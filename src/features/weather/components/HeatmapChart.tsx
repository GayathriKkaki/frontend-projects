"use client";

import { useState } from "react";
import { formatClock, formatValue } from "../lib/format";
import { heatmap, MONTHS } from "../lib/stats";
import type { Measure } from "../lib/weather";
import ChartTooltip from "./ChartTooltip";

type Cell = ReturnType<typeof heatmap>[number];

export default function HeatmapChart({ cells, measure }: { cells: Cell[]; measure: Measure }) {
  const [active, setActive] = useState<Cell | null>(null);
  const values = cells.map(({ value }) => value);
  const low = Math.min(...values);
  const high = Math.max(...values);
  const months = [...new Set(cells.map(({ month }) => month))];
  const strength = (value: number) => (high === low ? 50 : ((value - low) / (high - low)) * 100);

  return (
    <div className="heatmap">
      <div className="heatmap-grid" onPointerLeave={() => setActive(null)} aria-hidden="true">
        {months.map((month, row) => (
          <span key={month} className="heatmap-month" style={{ gridRow: row + 1 }}>
            {MONTHS[month]}
          </span>
        ))}
        {cells.map((cell) => (
          <span
            key={`${cell.month}-${cell.clock}`}
            className="heatmap-cell"
            style={{
              gridRow: months.indexOf(cell.month) + 1,
              gridColumn: cell.clock + 2,
              background: `color-mix(in oklab, var(--heat-high) ${strength(cell.value)}%, var(--heat-low))`,
            }}
            onPointerEnter={() => setActive(cell)}
            onPointerDown={() => setActive(cell)}
          />
        ))}
        {[0, 6, 12, 18].map((clock) => (
          <span key={clock} className="heatmap-clock" style={{ gridRow: months.length + 1, gridColumn: `${clock + 2} / span 6` }}>
            {formatClock(clock)}
          </span>
        ))}
        {active && (
          <div
            className="heatmap-tooltip"
            style={{
              left: `${((active.clock + 0.5) / 24) * 100}%`,
              top: `${(months.indexOf(active.month) / months.length) * 100}%`,
              transform: `translate(${active.clock > 12 ? "calc(-100% - 12px)" : "36px"}, 0)`,
            }}
          >
            <ChartTooltip
              rows={[{ value: formatValue(measure, active.value), label: `${MONTHS[active.month]}, ${formatClock(active.clock)}` }]}
            />
          </div>
        )}
      </div>
      <div className="heatmap-scale note">
        {formatValue(measure, low)}
        <span className="heatmap-ramp" aria-hidden="true" />
        {formatValue(measure, high)}
      </div>
    </div>
  );
}
