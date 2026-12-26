import type { ReactNode } from "react";

export type Sort<Key extends string> = { key: Key; descending: boolean };

export type Column<Row, Key extends string> = {
  /** Also the name to sort by, when the column can be sorted. */
  key: Key;
  header: string;
  render: (row: Row) => ReactNode;
  sortable?: boolean;
  align?: "right";
};

type Props<Row, Key extends string> = {
  label: string;
  /** The first column names each row. */
  columns: Column<Row, Key>[];
  rows: Row[];
  rowKey: (row: Row) => string;
  sort: Sort<Key>;
  onSort: (sort: Sort<Key>) => void;
  busy?: boolean;
};

/** A sortable table for any kind of row. The types keep columns, rows and sort keys in step. */
export default function DataTable<Row, Key extends string>({ label, columns, rows, rowKey, sort, onSort, busy }: Props<Row, Key>) {
  return (
    <div className="table-scroll" tabIndex={0} role="region" aria-label={label} aria-busy={busy}>
      <table>
        <thead>
          <tr>
            {columns.map(({ key, header, sortable, align }) => {
              const active = sort.key === key;
              return (
                <th
                  key={key}
                  scope="col"
                  className={align === "right" ? "number" : undefined}
                  aria-sort={active ? (sort.descending ? "descending" : "ascending") : undefined}
                >
                  {sortable ? (
                    <button
                      type="button"
                      className="sort-button"
                      onClick={() => onSort({ key, descending: active ? !sort.descending : false })}
                    >
                      {header}
                      <span aria-hidden="true">{active ? (sort.descending ? " ↓" : " ↑") : ""}</span>
                    </button>
                  ) : (
                    header
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={rowKey(row)}>
              {columns.map(({ key, render, align }, i) =>
                i === 0 ? (
                  <th key={key} scope="row">
                    {render(row)}
                  </th>
                ) : (
                  <td key={key} className={align === "right" ? "number" : undefined}>
                    {render(row)}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
