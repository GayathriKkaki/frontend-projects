"use client";

import type { ReactNode } from "react";

export type Cell = string | number;
type Props = {
  title: string;
  note: string;
  columns: string[];
  rows: Cell[][];
  wide?: boolean;
  legend?: { label: string; color: string }[];
  children: ReactNode;
};

const display = (cell: Cell) => (typeof cell === "number" ? Math.round(cell * 100) / 100 : cell);

function download(title: string, columns: string[], rows: Cell[][]) {
  const quote = (cell: Cell) => `"${String(display(cell)).replaceAll('"', '""')}"`;
  const csv = [columns, ...rows].map((row) => row.map(quote).join(",")).join("\r\n");
  // The mark at the start tells Excel the file is UTF-8, so "°C" shows correctly.
  const url = URL.createObjectURL(new Blob(["\uFEFF", csv], { type: "text/csv" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.csv`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** The frame every chart shares: title, legend, the numbers as a table, and a download. */
export default function ChartCard({ title, note, columns, rows, wide, legend, children }: Props) {
  return (
    <figure className={`card weather-card${wide ? " wide" : ""}`}>
      <figcaption>
        <h3>{title}</h3>
        <p className="note">{note}</p>
      </figcaption>
      {legend && (
        <ul className="legend">
          {legend.map(({ label, color }) => (
            <li key={label}>
              <span className="swatch" style={{ background: color }} aria-hidden="true" />
              {label}
            </li>
          ))}
        </ul>
      )}
      {rows.length === 0 ? <p className="message">Nothing to show for this period.</p> : children}
      <div className="card-tools">
        <details>
          <summary>View as a table</summary>
          <div className="table-scroll" tabIndex={0} role="region" aria-label={title}>
            <table>
              <thead>
                <tr>
                  {columns.map((column, i) => (
                    <th key={column} scope="col" className={i ? "number" : undefined}>
                      {column}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, r) => (
                  <tr key={r}>
                    {row.map((cell, i) =>
                      i ? (
                        <td key={i} className="number">
                          {display(cell)}
                        </td>
                      ) : (
                        <th key={i} scope="row">
                          {display(cell)}
                        </th>
                      ),
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
        <button
          type="button"
          className="link-button"
          disabled={rows.length === 0}
          aria-label={`Download ${title} as CSV`}
          onClick={() => download(title, columns, rows)}
        >
          Download CSV
        </button>
      </div>
    </figure>
  );
}
