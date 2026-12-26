import { blendSpeed, chooseQuality, nextSegment, secondsAhead, type Manifest, type Quality } from "./streaming";

export type StreamStats = {
  /** Heights on offer. Empty when the browser does the streaming itself. */
  heights: number[];
  /** The height of each downloaded piece, in order. Null means not downloaded. */
  loaded: (number | null)[];
  speed: number | null;
  bufferAhead: number;
};

export type StreamOptions = {
  quality: number | "auto";
  /** Bits a second, to try out a slow connection. */
  speedLimit: number;
};

const wait = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const timer = setTimeout(resolve, ms);
    signal.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(signal.reason);
    });
  });

/** Streams a clip piece by piece into a video element, changing quality to suit the connection. */
export class StreamPlayer {
  private manifest: Manifest | null = null;
  private source: MediaSource | null = null;
  private buffer: SourceBuffer | null = null;
  private objectUrl = "";
  private loaded: (number | null)[] = [];
  private speed: number | null = null;
  private current: Quality | null = null;
  private inits = new Map<number, ArrayBuffer>();
  private initInBuffer = 0;
  private download: { index: number; abort: AbortController } | null = null;
  private readonly closed = new AbortController();

  constructor(
    private readonly video: HTMLVideoElement,
    private readonly folder: string,
    private options: StreamOptions,
    private readonly onStats: (stats: StreamStats) => void,
    private readonly onError: () => void,
  ) {}

  async start() {
    const { signal } = this.closed;
    try {
      const response = await fetch(`${this.folder}/manifest.json`, { signal });
      if (!response.ok) throw new Error(`Manifest: ${response.status}`);
      const manifest = (await response.json()) as Manifest;
      const best = manifest.qualities[manifest.qualities.length - 1];
      const type = `video/mp4; codecs="${best.codecs}"`;

      if (typeof MediaSource === "undefined" || !MediaSource.isTypeSupported(type)) {
        // iPhones have no MediaSource, but Safari plays HLS playlists by itself.
        this.video.src = `${this.folder}/master.m3u8`;
        this.video.addEventListener("error", this.onError, { signal });
        return;
      }

      this.manifest = manifest;
      this.loaded = Array.from({ length: Math.ceil(manifest.duration / manifest.segmentSeconds) }, () => null);
      const source = new MediaSource();
      this.source = source;
      this.objectUrl = URL.createObjectURL(source);
      const opened = new Promise((resolve) => source.addEventListener("sourceopen", resolve, { once: true }));
      this.video.src = this.objectUrl;
      await opened;
      if (signal.aborted) return;
      this.buffer = source.addSourceBuffer(type);
      source.duration = manifest.duration;

      this.video.addEventListener("timeupdate", this.tick, { signal });
      this.video.addEventListener("seeking", this.tick, { signal });
      this.tick();
    } catch (error) {
      if (!signal.aborted) {
        console.error(error);
        this.onError();
      }
    }
  }

  setOptions(options: StreamOptions) {
    const changed = options.quality !== this.options.quality;
    // Speeds measured on the old connection say nothing about the new one.
    if (options.speedLimit !== this.options.speedLimit) this.speed = null;
    this.options = options;
    if (!this.manifest) return;
    if (changed && options.quality !== "auto") {
      // Replace what is waiting to play, but leave the piece on screen alone.
      const playing = Math.floor(this.video.currentTime / this.manifest.segmentSeconds);
      this.loaded = this.loaded.map((height, i) => (i > playing && height !== options.quality ? null : height));
      this.download?.abort.abort();
    }
    this.tick();
  }

  stop() {
    this.closed.abort();
    this.download?.abort.abort();
    this.video.removeAttribute("src");
    this.video.load();
    if (this.objectUrl) URL.revokeObjectURL(this.objectUrl);
  }

  private report() {
    this.onStats({
      heights: this.manifest?.qualities.map(({ height }) => height) ?? [],
      loaded: [...this.loaded],
      speed: this.speed,
      bufferAhead: secondsAhead(this.video.buffered, this.video.currentTime),
    });
  }

  private tick = () => {
    if (!this.manifest || this.closed.signal.aborted) return;
    this.report();
    const wanted = nextSegment(this.loaded, this.video.currentTime, this.manifest.segmentSeconds);
    if (this.download) {
      // After a jump, stop downloading a piece that is no longer needed next.
      if (wanted === null || this.download.index === wanted) return;
      this.download.abort.abort();
      return;
    }
    if (wanted !== null) void this.load(wanted);
  };

  private async load(index: number) {
    const { manifest, buffer, source } = this;
    if (!manifest || !buffer || !source) return;
    const abort = new AbortController();
    this.download = { index, abort };
    try {
      const ahead = secondsAhead(this.video.buffered, this.video.currentTime);
      const chosen = manifest.qualities.find(({ height }) => height === this.options.quality);
      const quality = chosen ?? chooseQuality(manifest.qualities, this.speed, ahead, this.current);
      const folder = `${this.folder}/${quality.height}`;

      let init = this.inits.get(quality.height);
      if (!init) {
        init = await this.get(`${folder}/init.mp4`, abort.signal);
        this.inits.set(quality.height, init);
      }
      const began = performance.now();
      const data = await this.get(`${folder}/${index}.m4s`, abort.signal);
      const bits = data.byteLength * 8;
      await wait(Math.max(0, (bits / this.options.speedLimit) * 1000 - (performance.now() - began)), abort.signal);
      this.speed = blendSpeed(this.speed, bits, (performance.now() - began) / 1000);

      // The decoder needs the new quality's settings before its first piece.
      if (this.initInBuffer !== quality.height) await this.append(buffer, init);
      this.initInBuffer = quality.height;
      await this.append(buffer, data);
      this.current = quality;
      this.loaded[index] = quality.height;

      // The first frame starts slightly after zero, so step onto it.
      const { buffered, currentTime } = this.video;
      if (currentTime === 0 && buffered.length > 0 && buffered.start(0) > 0) this.video.currentTime = buffered.start(0);
      // Earlier gaps are fine: jumping back opens the stream again.
      if (this.loaded.slice(index).every((height) => height !== null) && source.readyState === "open") source.endOfStream();
    } catch (error) {
      if (!abort.signal.aborted && !this.closed.signal.aborted) {
        console.error(error);
        this.closed.abort();
        this.onError();
      }
    } finally {
      this.download = null;
      this.tick();
    }
  }

  private async get(url: string, signal: AbortSignal) {
    const response = await fetch(url, { signal });
    if (!response.ok) throw new Error(`${url}: ${response.status}`);
    return response.arrayBuffer();
  }

  private append(buffer: SourceBuffer, data: ArrayBuffer) {
    return new Promise<void>((resolve, reject) => {
      const done = new AbortController();
      const finish = (action: () => void) => () => {
        done.abort();
        action();
      };
      buffer.addEventListener("updateend", finish(resolve), { signal: done.signal });
      buffer.addEventListener("error", finish(() => reject(new Error("The browser couldn't read this video."))), { signal: done.signal });
      buffer.appendBuffer(data);
    });
  }
}
