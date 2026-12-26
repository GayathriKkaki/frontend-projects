"use client";

import { useGetMixQuery } from "@/features/energy/store/plantsApi";
import MixChart from "./MixChart";

/** Loads the electricity mix, then shows its chart. */
export default function MixSection() {
  const { data, isError, refetch } = useGetMixQuery();
  if (data) return <MixChart rows={data} />;
  if (!isError) return <p className="card">Loading the electricity mix…</p>;
  return (
    <div className="card message" role="alert">
      <p>The electricity mix didn&apos;t load. Check your connection and try again.</p>
      <button type="button" className="button" onClick={refetch}>
        Try again
      </button>
    </div>
  );
}
