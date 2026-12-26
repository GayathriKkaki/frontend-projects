export const STATUSES = { pending: "Pending", shipped: "Shipped", delivered: "Delivered", cancelled: "Cancelled" } as const;
export type Status = keyof typeof STATUSES;
export const STATUS_KEYS = Object.keys(STATUSES) as Status[];
export const isStatus = (value: unknown): value is Status => STATUS_KEYS.includes(value as Status);

export type Order = {
  id: string;
  customer: string;
  city: string;
  /** Written as 2025-01-31 */
  date: string;
  /** In rupees */
  total: number;
  status: Status;
};

export const SORT_KEYS = ["id", "customer", "date", "total"] as const;
export type SortKey = (typeof SORT_KEYS)[number];

export type OrderQuery = {
  search: string;
  status: Status | "";
  sort: SortKey;
  descending: boolean;
  /** Starts at 1 */
  page: number;
};

export type OrderPage = { orders: Order[]; total: number; page: number; pageCount: number };
/** Cancelled orders don't count as sales. */
export type Summary = { sales: number; orders: number; byMonth: { month: string; sales: number }[]; byStatus: Record<Status, number> };
