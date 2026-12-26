"use client";

import { ArcElement, BarElement, CategoryScale, Chart, LinearScale, Tooltip, type TooltipOptions } from "chart.js";
import { useEffect } from "react";
import { Bar, Doughnut } from "react-chartjs-2";
import { useAppDispatch, useAppSelector } from "../store";
import { fetchSummary, queryChanged } from "../store/ordersSlice";
import { STATUS_KEYS, STATUSES } from "../types";
import { formatRupees } from "../format";
import { useThemeColors } from "./useThemeColors";

// Only the parts in use are loaded, which keeps the download small.
Chart.register(ArcElement, BarElement, CategoryScale, LinearScale, Tooltip);

export default function SummaryCharts() {
  const dispatch = useAppDispatch();
  const { summary, summaryError } = useAppSelector((state) => state.orders);
  const colors = useThemeColors();

  useEffect(() => {
    const request = dispatch(fetchSummary());
    return () => request.abort();
  }, [dispatch]);

  if (summaryError && !summary) {
    return (
      <div className="card message" role="alert">
        <p>{summaryError}</p>
        <button type="button" className="button" onClick={() => void dispatch(fetchSummary())}>
          Try again
        </button>
      </div>
    );
  }
  if (!summary || !colors) return <p role="status">Loading sales…</p>;

  const tooltip: Partial<TooltipOptions> = {
    backgroundColor: colors.surface,
    titleColor: colors.muted,
    bodyColor: colors.text,
    borderColor: colors.border,
    borderWidth: 1,
    displayColors: false,
  };
  const bands = [colors["band-1"], colors["band-2"], colors["band-3"], colors["band-4"]];
  const cards = [
    { label: "Sales in 2025", value: formatRupees(summary.sales), note: "Leaves out cancelled orders" },
    { label: "Orders", value: String(summary.orders), note: "Leaves out cancelled orders" },
    { label: "Average order", value: formatRupees(summary.orders ? summary.sales / summary.orders : 0) },
  ];

  return (
    <>
      <dl className="summary">
        {cards.map(({ label, value, note }) => (
          <div key={label} className="card">
            <dt>{label}</dt>
            <dd className="summary-value">{value}</dd>
            {note && <dd className="note">{note}</dd>}
          </div>
        ))}
      </dl>
      <div className="explorer-grid">
        <figure className="card weather-card">
          <h3>Sales by month</h3>
          <div className="weather-chart">
            <Bar
              role="img"
              aria-label={`Sales by month. ${summary.byMonth.map(({ month, sales }) => `${month} ${formatRupees(sales)}`).join(", ")}`}
              data={{
                labels: summary.byMonth.map(({ month }) => month),
                datasets: [
                  { data: summary.byMonth.map(({ sales }) => sales), backgroundColor: colors["series-1"], borderRadius: 4, maxBarThickness: 32 },
                ],
              }}
              options={{
                maintainAspectRatio: false,
                animation: false,
                plugins: { tooltip: { ...tooltip, callbacks: { label: ({ parsed }) => formatRupees(parsed.y ?? 0) } } },
                scales: {
                  x: { grid: { display: false }, border: { color: colors.grid }, ticks: { color: colors.muted } },
                  y: {
                    grid: { color: colors.grid },
                    border: { display: false },
                    ticks: { color: colors.muted, maxTicksLimit: 5, callback: (value) => formatRupees(Number(value)) },
                  },
                },
              }}
            />
          </div>
        </figure>
        <figure className="card weather-card">
          <h3>Orders by status</h3>
          <ul className="legend">
            {STATUS_KEYS.map((status, i) => (
              <li key={status}>
                <span className="swatch" style={{ background: bands[i] }} aria-hidden="true" />
                <button type="button" className="link-button" onClick={() => dispatch(queryChanged({ status }))}>
                  {STATUSES[status]} ({summary.byStatus[status]})
                </button>
              </li>
            ))}
          </ul>
          <div className="weather-chart">
            <Doughnut
              aria-hidden="true"
              data={{
                labels: STATUS_KEYS.map((status) => STATUSES[status]),
                datasets: [
                  { data: STATUS_KEYS.map((status) => summary.byStatus[status]), backgroundColor: bands, borderColor: colors.surface, borderWidth: 2 },
                ],
              }}
              options={{
                maintainAspectRatio: false,
                animation: false,
                cutout: "62%",
                plugins: { tooltip: { ...tooltip, callbacks: { label: ({ parsed }) => `${parsed} orders` } } },
                onClick: (_event, [slice]) => slice && dispatch(queryChanged({ status: STATUS_KEYS[slice.index] })),
              }}
            />
          </div>
          <p className="note">Choose a status to filter the orders below.</p>
        </figure>
      </div>
    </>
  );
}
