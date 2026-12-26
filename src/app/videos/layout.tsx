import type { Metadata } from "next";
import ProjectHeader from "@/components/ProjectHeader";

export const metadata: Metadata = {
  title: "Video Streaming",
  description: "A video site with its own player, which changes quality to suit the connection.",
};

export default function VideosLayout({ children }: LayoutProps<"/videos">) {
  return (
    <>
      <ProjectHeader title="Video Streaming" intro="Find a video, then watch the player adapt to your connection." />
      <main>{children}</main>
      <footer className="site-footer">
        <p>The clips were drawn in code for this project. The channels, titles and view counts are made up.</p>
        <p>What you watch, like and write is kept only in this browser.</p>
      </footer>
    </>
  );
}
