"use client";

import { useEffect, useRef, useState } from "react";
import { useStored } from "@/components/useStored";
import { parseProgress, resumeTime } from "../lib/saved";
import { StreamPlayer, type StreamOptions, type StreamStats } from "../lib/StreamPlayer";
import type { Video } from "../lib/videos";

const NETWORKS = [
  { label: "Your real speed", limit: Infinity },
  { label: "Medium, 900 kbit/s", limit: 900_000 },
  { label: "Slow, 300 kbit/s", limit: 300_000 },
];

const formatSpeed = (speed: number | null) =>
  speed === null ? "Not measured yet" : speed >= 1e6 ? `${(speed / 1e6).toFixed(1)} Mbit/s` : `${Math.round(speed / 1000)} kbit/s`;

export default function Player({ video }: { video: Video }) {
  const element = useRef<HTMLVideoElement>(null);
  const player = useRef<StreamPlayer | null>(null);
  const [options, setOptions] = useState<StreamOptions>({ quality: "auto", speedLimit: Infinity });
  const [stats, setStats] = useState<StreamStats | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [progress, setProgress] = useStored("video-progress", parseProgress);
  const latest = useRef({ options, progress });

  useEffect(() => {
    latest.current = { options, progress };
  });

  useEffect(() => {
    if (!element.current) return;
    const stream = new StreamPlayer(element.current, `/media/${video.clip}`, latest.current.options, setStats, () => setFailed(true));
    player.current = stream;
    // Saved progress is read here, not earlier, because the first draw matches the server and has none.
    const resume = (event: Event) => {
      const time = resumeTime(latest.current.progress[video.id]);
      if (time) (event.target as HTMLVideoElement).currentTime = time;
    };
    const target = element.current;
    target.addEventListener("loadedmetadata", resume, { once: true });
    void stream.start();
    return () => {
      target.removeEventListener("loadedmetadata", resume);
      stream.stop();
    };
  }, [video.id, video.clip, attempt]);

  function change(next: Partial<StreamOptions>) {
    const merged = { ...options, ...next };
    setOptions(merged);
    player.current?.setOptions(merged);
  }

  const lastSaved = useRef(0);
  function saveProgress(force: boolean) {
    const time = element.current?.currentTime ?? 0;
    // Once every two seconds is plenty.
    if (time < 1 || (!force && Math.abs(time - lastSaved.current) < 2)) return;
    lastSaved.current = time;
    setProgress((saved) => ({ ...saved, [video.id]: Math.round(time * 10) / 10 }));
  }

  return (
    <div className="player">
      <video
        ref={element}
        controls
        playsInline
        poster={`/media/${video.clip}/poster.jpg`}
        aria-label={video.title}
        onTimeUpdate={() => saveProgress(false)}
        onPause={() => saveProgress(true)}
      >
        <track kind="captions" srcLang="en" label="English" src={`/media/${video.clip}/captions.vtt`} />
      </video>

      {failed && (
        <div className="card message" role="alert">
          <p>The video stopped loading. Check your connection and try again.</p>
          <button
            type="button"
            className="button"
            onClick={() => {
              setFailed(false);
              setAttempt(attempt + 1);
            }}
          >
            Try again
          </button>
        </div>
      )}

      {stats && stats.heights.length > 0 && (
        <div className="card player-panel">
          <div className="filters">
            <label className="field">
              Quality
              <select
                value={options.quality}
                onChange={({ target }) => change({ quality: target.value === "auto" ? "auto" : Number(target.value) })}
              >
                <option value="auto">Auto</option>
                {stats.heights.map((height) => (
                  <option key={height} value={height}>
                    {height}p
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              Try a connection
              <select value={options.speedLimit} onChange={({ target }) => change({ speedLimit: Number(target.value) })}>
                {NETWORKS.map(({ label, limit }) => (
                  <option key={label} value={limit}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <dl className="player-stats">
              <div>
                <dt>Measured speed</dt>
                <dd>{formatSpeed(stats.speed)}</dd>
              </div>
              <div>
                <dt>Ready to play</dt>
                <dd>{stats.bufferAhead.toFixed(1)} s ahead</dd>
              </div>
            </dl>
          </div>
          <ol className="player-pieces" aria-label="Quality of each two-second piece">
            {stats.loaded.map((height, i) => (
              <li key={i} data-height={height ?? undefined}>
                {height ? `${height}p` : <span aria-label="Not downloaded">–</span>}
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
