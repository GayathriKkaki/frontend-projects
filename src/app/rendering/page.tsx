import type { Metadata } from "next";
import ProjectHeader from "@/components/ProjectHeader";
import HeavyWork from "@/features/rendering/components/HeavyWork";
import LayoutThrash from "@/features/rendering/components/LayoutThrash";
import LongList from "@/features/rendering/components/LongList";
import Pipeline from "@/features/rendering/components/Pipeline";

export const metadata: Metadata = {
  title: "Rendering Lab",
  description: "Experiments that measure how browsers draw pages, run live in your own browser.",
};

export default function RenderingPage() {
  return (
    <>
      <ProjectHeader title="Rendering Lab" intro="See why pages freeze, with experiments measured in your own browser." />
      <main>
        <Pipeline />
        <HeavyWork />
        <LayoutThrash />
        <LongList />
      </main>
      <footer className="site-footer">
        <p>The results depend on your device and what else it is doing. Run each one a few times, and compare them with each other.</p>
      </footer>
    </>
  );
}
