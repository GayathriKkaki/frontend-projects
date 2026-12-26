"use client";

import { useEffect, useState } from "react";
import DataTable, { type Column } from "@/components/DataTable";
import { formatDate, formatRupees } from "../format";
import { useAppDispatch, useAppSelector } from "../store";
import { fetchOrders, queryChanged, updateStatus } from "../store/ordersSlice";
import { STATUS_KEYS, STATUSES, type Order, type SortKey, type Status } from "../types";

const SEARCH_DELAY = 300;

export default function OrdersTable() {
  const dispatch = useAppDispatch();
  const { query, result, loading, loadError, saveError } = useAppSelector((state) => state.orders);
  const [search, setSearch] = useState(query.search);

  // Every change to the query loads new orders and cancels the request before it.
  useEffect(() => {
    const request = dispatch(fetchOrders());
    return () => request.abort();
  }, [dispatch, query]);

  // Waits for a pause in typing before searching.
  useEffect(() => {
    if (search.trim() === query.search) return;
    const timer = setTimeout(() => dispatch(queryChanged({ search: search.trim() })), SEARCH_DELAY);
    return () => clearTimeout(timer);
  }, [dispatch, search, query.search]);

  const columns: Column<Order, SortKey | "city" | "status">[] = [
    { key: "id", header: "Order", render: ({ id }) => id, sortable: true },
    { key: "customer", header: "Customer", render: ({ customer }) => customer, sortable: true },
    { key: "city", header: "City", render: ({ city }) => city },
    { key: "date", header: "Date", render: ({ date }) => formatDate(date), sortable: true },
    { key: "total", header: "Total", render: ({ total }) => formatRupees(total), sortable: true, align: "right" },
    {
      key: "status",
      header: "Status",
      render: ({ id, status }) => (
        <select
          aria-label={`Status of ${id}`}
          value={status}
          onChange={(event) => void dispatch(updateStatus({ id, from: status, to: event.target.value as Status }))}
        >
          {STATUS_KEYS.map((key) => (
            <option key={key} value={key}>
              {STATUSES[key]}
            </option>
          ))}
        </select>
      ),
    },
  ];

  return (
    <section aria-labelledby="orders-heading">
      <h2 id="orders-heading">Orders</h2>
      <div className="filters">
        <label className="field field-search">
          Order, customer or city
          <input type="search" value={search} maxLength={100} onChange={(event) => setSearch(event.target.value)} />
        </label>
        <label className="field">
          Status
          <select value={query.status} onChange={(event) => dispatch(queryChanged({ status: event.target.value as Status | "" }))}>
            <option value="">All</option>
            {STATUS_KEYS.map((key) => (
              <option key={key} value={key}>
                {STATUSES[key]}
              </option>
            ))}
          </select>
        </label>
      </div>

      {saveError && (
        <p className="error" role="alert">
          {saveError}
        </p>
      )}
      {loadError ? (
        <div className="card message" role="alert">
          <p>{loadError}</p>
          <button type="button" className="button" disabled={loading} onClick={() => void dispatch(fetchOrders())}>
            Try again
          </button>
        </div>
      ) : !result ? (
        <p role="status">Loading orders…</p>
      ) : (
        <div className="card">
          {result.orders.length > 0 && (
            <DataTable
              label="Orders"
              columns={columns}
              rows={result.orders}
              rowKey={({ id }) => id}
              sort={{ key: query.sort, descending: query.descending }}
              // Only the sortable columns call this.
              onSort={({ key, descending }) => dispatch(queryChanged({ sort: key as SortKey, descending }))}
              busy={loading}
            />
          )}
          <div className="pager">
            <span role="status">
              {result.total === 0 ? "No orders match." : `${result.total} orders, page ${result.page} of ${result.pageCount}`}
            </span>
            <button
              type="button"
              className="button"
              disabled={loading || result.page <= 1}
              onClick={() => dispatch(queryChanged({ page: result.page - 1 }))}
            >
              Previous
            </button>
            <button
              type="button"
              className="button"
              disabled={loading || result.page >= result.pageCount}
              onClick={() => dispatch(queryChanged({ page: result.page + 1 }))}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
