import type { Metadata } from "next";
import ProjectHeader from "@/components/ProjectHeader";
import DecisionBoard from "@/features/decisions/components/DecisionBoard";

export const metadata: Metadata = {
  title: "Architecture Decisions",
  description: "Weigh up common frontend architecture choices and see what would change the answer.",
};

export default function DecisionsPage() {
  return (
    <>
      <ProjectHeader title="Architecture Decisions" intro="Say what matters, compare the options, and see how firm the answer is." />
      <main>
        <DecisionBoard />
      </main>
      <footer className="site-footer">
        <p>The scores are judgement calls, not measurements. Use them to start a discussion.</p>
      </footer>
    </>
  );
}
