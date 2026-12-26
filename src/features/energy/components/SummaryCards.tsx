"use client";

import { formatCapacity, formatCount, formatPercent } from "@/features/energy/lib/format";
import { selectSummary, useAppSelector } from "@/features/energy/store";

export default function SummaryCards({ ready }: { ready: boolean }) {
  const { count, mw, renewableShare } = useAppSelector(selectSummary);
  const cards = [
    { label: "Power plants", value: formatCount(count) },
    { label: "Total capacity", value: formatCapacity(mw) },
    {
      label: "Renewable share of capacity",
      value: renewableShare === null ? "–" : formatPercent(renewableShare),
      note: "Hydro, wind, solar and biomass",
    },
  ];

  return (
    <>
      <dl className="summary">
        {cards.map(({ label, value, note }) => (
          <div key={label} className="card">
            <dt>{label}</dt>
            <dd className="summary-value">{ready ? value : "…"}</dd>
            {note && <dd className="note">{note}</dd>}
          </div>
        ))}
      </dl>
      <p className="visually-hidden" role="status">
        {ready ? `${formatCount(count)} power plants match` : "Loading power plants"}
      </p>
    </>
  );
}
