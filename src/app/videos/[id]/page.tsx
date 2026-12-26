import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Player from "@/features/videos/components/Player";
import Reactions from "@/features/videos/components/Reactions";
import VideoCard from "@/features/videos/components/VideoCard";
import { findVideo, formatViews, upNext, videos } from "@/features/videos/lib/videos";

type Props = PageProps<"/videos/[id]">;

export const generateStaticParams = () => videos.map(({ id }) => ({ id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const video = findVideo((await params).id);
  return video ? { title: video.title, description: video.description } : { title: "Video not found" };
}

export default async function VideoPage({ params }: Props) {
  const video = findVideo((await params).id);
  if (!video) notFound();

  return (
    <div className="watch">
      <section aria-labelledby="video-heading">
        <p>
          <Link href="/videos">Back to all videos</Link>
        </p>
        <Player key={video.id} video={video} />
        <h2 id="video-heading">{video.title}</h2>
        <p className="note">
          {video.channel} · {formatViews(video.views)}
        </p>
        <p>{video.description}</p>
        <Reactions key={`${video.id}-reactions`} videoId={video.id} />
      </section>
      <aside aria-labelledby="next-heading">
        <h2 id="next-heading">Up next</h2>
        <ul className="up-next">
          {upNext(video)
            .slice(0, 5)
            .map((next) => (
              <li key={next.id}>
                <VideoCard video={next} compact />
              </li>
            ))}
        </ul>
      </aside>
    </div>
  );
}
