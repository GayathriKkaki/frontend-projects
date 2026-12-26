import type { Metadata } from "next";
import ProjectHeader from "@/components/ProjectHeader";
import Practice from "@/features/speech/components/Practice";
import Progress from "@/features/speech/components/Progress";
import Providers from "@/features/speech/components/Providers";

export const metadata: Metadata = {
  title: "Speech Practice",
  description: "Record a short talk on video or audio, then see its transcript and scores.",
};

export default function SpeechPage() {
  return (
    <>
      <ProjectHeader title="Speech Practice" intro="Record a short talk, then see what you said and how you scored." />
      <main>
        <Providers>
          <Practice />
          <Progress />
        </Providers>
      </main>
      <footer className="site-footer">
        <h2>Your privacy</h2>
        <p>
          Video and sound stay in this tab and are gone when you close it. The transcripts and scores of talks you submit
          are kept in this browser until you delete them. While &ldquo;Write down what I say&rdquo; is on, your browser may
          also send your voice to its speech service.
        </p>
      </footer>
    </>
  );
}
