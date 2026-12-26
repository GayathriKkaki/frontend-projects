"use client";

import dynamic from "next/dynamic";
import { selectVisiblePlants, useAppSelector } from "@/features/energy/store";
import { useGetPlantsQuery } from "@/features/energy/store/plantsApi";
import FilterBar from "./FilterBar";
import FuelChart from "./FuelChart";
import PlantTable from "./PlantTable";
import SummaryCards from "./SummaryCards";
import { useFilterUrl } from "./useFilterUrl";

// Leaflet needs the browser's window object, so the map is never rendered on the server.
const PlantMap = dynamic(() => import("./PlantMap"), {
  ssr: false,
  loading: () => <div className="map map-loading">Loading map…</div>,
});

export default function Explorer() {
  useFilterUrl();
  const { isError, isSuccess, refetch } = useGetPlantsQuery();
  const plants = useAppSelector(selectVisiblePlants);

  return (
    <section aria-labelledby="plants-heading">
      <h2 id="plants-heading">Power plants</h2>
      <FilterBar />

      {isError ? (
        <div className="card message" role="alert">
          <p>The power plant data didn&apos;t load. Check your connection and try again.</p>
          <button type="button" className="button" onClick={refetch}>
            Try again
          </button>
        </div>
      ) : (
        <>
          <SummaryCards ready={isSuccess} />
          <div className="explorer-grid">
            <PlantMap plants={plants} />
            <FuelChart ready={isSuccess} />
          </div>
          <PlantTable plants={plants} ready={isSuccess} />
        </>
      )}
    </section>
  );
}
