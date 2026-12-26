import type { Metadata } from "next";
import ProjectHeader from "@/components/ProjectHeader";
import Notes from "@/features/notes/components/Notes";

export const metadata: Metadata = {
  title: "Offline Notes",
  description: "An installable notes app that works without a connection and syncs later.",
};

export default function NotesPage() {
  return (
    <>
      {/* Written by hand because the login check needs cookies, which browsers leave out of manifest requests by default. */}
      <link rel="manifest" href="/notes-app/manifest.webmanifest" crossOrigin="use-credentials" />
      <ProjectHeader title="Offline Notes" intro="Write without a connection. Your notes sync when it comes back." />
      <main>
        <Notes />
      </main>
      <footer className="site-footer">
        <p>
          Your notes never leave this browser. The server and the other device are played by a second copy kept beside
          them.
        </p>
      </footer>
    </>
  );
}
