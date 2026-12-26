import type { Order, OrderPage, OrderQuery, Status, Summary } from "./types";

/** An error whose message was written for the reader. */
export class ApiError extends Error {}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`/api/admin/${path}`, options);
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new ApiError(body?.error ?? "The server had a problem. Try again.");
  }
  return response.json();
}

export function getOrders(query: OrderQuery, signal: AbortSignal) {
  const params = new URLSearchParams(Object.entries(query).map(([key, value]) => [key, String(value)]));
  return request<OrderPage>(`orders?${params}`, { signal });
}

export const getSummary = (signal: AbortSignal) => request<Summary>("summary", { signal });

export const patchStatus = (id: string, status: Status) =>
  request<Order>(`orders/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
