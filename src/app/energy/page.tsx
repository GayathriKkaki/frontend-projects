import type { Metadata } from "next";
import ProjectHeader from "@/components/ProjectHeader";
import Explorer from "@/features/energy/components/Explorer";
import MixChart from "@/features/energy/components/MixChart";
import Providers from "@/features/energy/components/Providers";
import mix from "@/features/energy/data/mix.json";

export const metadata: Metadata = {
  title: "Energy Explorer",
  description:
    "Explore 1,589 Indian power plants on a map and see how India's electricity mix has changed since 1985.",
};

export default function EnergyPage() {
  return (
    <>
      <ProjectHeader
        title="Energy Explorer"
        intro="Where India's power plants are, and how its electricity mix has changed."
      />

      <main>
        <Providers>
          <Explorer />
        </Providers>
        <MixChart rows={mix} />
      </main>

      <footer className="site-footer">
        <h2>About the data</h2>
        <p>
          <strong>Power plants:</strong>{" "}
          <a href="https://github.com/wri/global-power-plant-database">Global Power Plant Database v1.3</a>{" "}
          by the World Resources Institute, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.
          It has not been updated since early 2022, so newer plants are missing. Solar and wind capacity in
          particular are far below today&apos;s totals. Some plant names were corrected.
        </p>
        <p>
          <strong>Electricity mix:</strong>{" "}
          <a href="https://github.com/owid/energy-data">Our World in Data energy dataset</a>,{" "}
          <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>, based on Ember and the Energy
          Institute Statistical Review of World Energy.
        </p>
      </footer>
    </>
  );
}
