import type { Metadata } from "next";
import ProjectHeader from "@/components/ProjectHeader";
import Practice from "@/features/speech/components/Practice";
import Progress from "@/features/speech/components/Progress";
import Providers from "@/features/speech/components/Providers";

export const metadata: Metadata = {
  title: "Speech Practice",
  description: "Record a short talk, see your pace and filler words, and follow your progress over time.",
};

export default function SpeechPage() {
  return (
    <>
      <ProjectHeader title="Speech Practice" intro="Record a short talk and check your pace and filler words." />
      <main>
        <Providers>
          <Practice />
          <Progress />
        </Providers>
      </main>
      <footer className="site-footer">
        <h2>Your privacy</h2>
        <p>
          Recordings stay in this tab and are gone when you close it. Only the numbers from talks you save are kept, in
          this browser. If you turn on &ldquo;Write down what I say&rdquo;, your browser may also send your voice to its
          speech service.
        </p>
      </footer>
    </>
  );
}
