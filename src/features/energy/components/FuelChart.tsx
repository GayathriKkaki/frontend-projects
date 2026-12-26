"use client";

import { formatCapacity, formatCount } from "@/features/energy/lib/format";
import { fuelColor } from "@/features/energy/lib/fuels";
import { selectSummary, useAppSelector } from "@/features/energy/store";
import { Bar, BarChart, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export default function FuelChart({ ready }: { ready: boolean }) {
  const { byFuel } = useAppSelector(selectSummary);

  return (
    <figure className="card chart-card">
      <figcaption>
        <h3>Capacity by fuel</h3>
      </figcaption>
      {ready && byFuel.length === 0 ? (
        <p className="message">No plants match these filters.</p>
      ) : (
        <div className="fuel-chart">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={byFuel}
              layout="vertical"
              margin={{ top: 0, right: 72, bottom: 0, left: 0 }}
              accessibilityLayer
            >
              <XAxis type="number" hide />
              <YAxis type="category" dataKey="fuel" width={68} axisLine={false} tickLine={false} tick={{ fill: "var(--muted)", fontSize: 13 }} />
              <Tooltip
                cursor={{ fill: "var(--hover)" }}
                content={({ active, payload }) => {
                  const total = payload?.[0]?.payload as (typeof byFuel)[number] | undefined;
                  if (!active || !total) return null;
                  return (
                    <div className="tooltip">
                      <strong>{formatCapacity(total.mw)}</strong>
                      <div>
                        {total.fuel}, {formatCount(total.count)} {total.count === 1 ? "plant" : "plants"}
                      </div>
                    </div>
                  );
                }}
              />
              <Bar dataKey="mw" radius={[0, 4, 4, 0]} maxBarSize={22} isAnimationActive={false}>
                {byFuel.map(({ fuel }) => (
                  <Cell key={fuel} fill={fuelColor(fuel)} />
                ))}
                <LabelList
                  dataKey="mw"
                  position="right"
                  fill="var(--text)"
                  fontSize={13}
                  formatter={(mw) => formatCapacity(Number(mw))}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </figure>
  );
}
