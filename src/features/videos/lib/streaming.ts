/** One version of a clip. `bitrate` is for its largest piece, so it is never an underestimate. */
export type Quality = { height: number; width: number; bitrate: number; codecs: string; segments: number };
export type Manifest = { duration: number; segmentSeconds: number; qualities: Quality[] };

/** Download this far ahead, then pause. More would waste data when people leave early. */
export const BUFFER_TARGET = 6;
/** Enough saved up to risk a better quality. */
const SAFE_TO_RAISE = 3;
/** So much saved up that a slow moment can be ignored. */
const SAFE_TO_HOLD = 5;
/** Leaves room for the connection to dip. */
const SPEED_MARGIN = 0.8;

/**
 * Blends the newest speed with earlier ones, so one odd download doesn't change the quality.
 * It averages time per bit, which lets a slowdown count for more than an earlier burst of speed.
 */
export const blendSpeed = (previous: number | null, bits: number, seconds: number) => {
  const latest = bits / Math.max(seconds, 0.001);
  return previous === null ? latest : 1 / (0.6 / previous + 0.4 / latest);
};

/** Picks a quality from the measured speed (bits a second) and the seconds already downloaded. */
export function chooseQuality(qualities: Quality[], speed: number | null, bufferAhead: number, current: Quality | null): Quality {
  const sorted = [...qualities].sort((a, b) => a.bitrate - b.bitrate);
  // Start small, so the first picture appears quickly.
  if (speed === null || !current) return sorted[0];
  const affordable = sorted.findLast(({ bitrate }) => bitrate <= speed * SPEED_MARGIN) ?? sorted[0];
  if (affordable.bitrate > current.bitrate && bufferAhead < SAFE_TO_RAISE) return current;
  if (affordable.bitrate < current.bitrate && bufferAhead > SAFE_TO_HOLD) return current;
  return affordable;
}

/** The next piece to download, or null when enough is ready. `loaded` holds each piece's height. */
export function nextSegment(loaded: (number | null)[], time: number, segmentSeconds: number): number | null {
  for (let i = Math.floor(time / segmentSeconds); i < loaded.length; i++) {
    if (loaded[i] === null) return i * segmentSeconds - time < BUFFER_TARGET ? i : null;
  }
  return null;
}

/** Seconds that can play from here without stopping. */
export function secondsAhead(buffered: TimeRanges, time: number) {
  for (let i = 0; i < buffered.length; i++) {
    if (buffered.start(i) <= time + 0.1 && buffered.end(i) > time) return buffered.end(i) - time;
  }
  return 0;
}
