"use client";

import Image from "next/image";
import Link from "next/link";
import { useStored } from "@/components/useStored";
import { parseProgress } from "../lib/saved";
import { CLIP_SECONDS, formatViews, type Video } from "../lib/videos";

export default function VideoCard({ video, compact }: { video: Video; compact?: boolean }) {
  const [progress] = useStored("video-progress", parseProgress);
  const watched = Math.round(((progress[video.id] ?? 0) / CLIP_SECONDS) * 100);

  return (
    <article className={compact ? "video-card video-card-compact" : "video-card"}>
      <div className="video-thumb">
        <Image src={`/media/${video.clip}/poster.jpg`} alt="" width={640} height={360} unoptimized />
        <span className="video-length">0:{CLIP_SECONDS}</span>
        {watched > 0 && <span className="video-watched" style={{ width: `${watched}%` }} />}
      </div>
      <h3>
        <Link href={`/videos/${video.id}`}>{video.title}</Link>
      </h3>
      <p className="note">
        {video.channel} · {formatViews(video.views)}
        {watched > 0 && ` · ${watched}% watched`}
      </p>
    </article>
  );
}
