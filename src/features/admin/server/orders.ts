import { isStatus, SORT_KEYS, STATUS_KEYS, type Order, type OrderPage, type OrderQuery, type SortKey, type Status, type Summary } from "../types";

const FIRST = ["Aarav", "Diya", "Farhan", "Isha", "Joseph", "Kavya", "Manish", "Neha", "Pooja", "Rahul", "Sara", "Varun"];
const LAST = ["Bhat", "Chopra", "Das", "Fernandes", "Gupta", "Hussain", "Joshi", "Kulkarni", "Mehta", "Reddy", "Singh"];
const CITIES = ["Bengaluru", "Chennai", "Delhi", "Hyderabad", "Kochi", "Mumbai", "Pune"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const ORDER_COUNT = 240;
export const PAGE_SIZE = 10;

/** Random-looking numbers that are the same every time, so every server has the same sample orders. */
function makeRandom(seed: number) {
  return () => {
    seed = (seed * 48271) % 2147483647;
    return seed / 2147483647;
  };
}

function makeOrders(): Order[] {
  const random = makeRandom(2025);
  const pick = <T,>(items: readonly T[]) => items[Math.floor(random() * items.length)];
  return Array.from({ length: ORDER_COUNT }, (_, i) => {
    // Spread evenly over 2025, in order.
    const date = new Date(Date.UTC(2025, 0, 1 + Math.floor((i / ORDER_COUNT) * 365)));
    const chance = random();
    const recent = i > ORDER_COUNT - 40;
    const status: Status = chance < 0.08 ? "cancelled" : !recent ? "delivered" : chance < 0.5 ? "pending" : "shipped";
    return {
      id: `ORD-${1001 + i}`,
      customer: `${pick(FIRST)} ${pick(LAST)}`,
      city: pick(CITIES),
      date: date.toISOString().slice(0, 10),
      total: 200 + Math.floor(random() * 90) * 50 + i * 5,
      status,
    };
  });
}

const sampleOrders = makeOrders();

/** Status changes made by one visitor, by order ID. */
export type Changes = Record<string, Status>;

/** Reads the changes from a cookie, leaving out anything that isn't a real order and status. */
export function parseChanges(text: string | undefined): Changes {
  try {
    const saved: unknown = JSON.parse(text ?? "{}");
    if (typeof saved !== "object" || saved === null) return {};
    return Object.fromEntries(Object.entries(saved).filter(([id, status]) => findOrder(id) && isStatus(status)));
  } catch {
    return {};
  }
}

export const findOrder = (id: string) => sampleOrders.find((order) => order.id === id);

const withChanges = (changes: Changes) => sampleOrders.map((order) => ({ ...order, status: changes[order.id] ?? order.status }));

/** Reads a query from the URL. Anything missing or unknown gets its default. */
export function parseQuery(params: URLSearchParams): OrderQuery {
  const status = params.get("status");
  const sort = params.get("sort") as SortKey;
  const page = Number(params.get("page"));
  return {
    search: (params.get("search") ?? "").trim().slice(0, 100),
    status: isStatus(status) ? status : "",
    sort: SORT_KEYS.includes(sort) ? sort : "date",
    descending: params.get("descending") !== "false",
    page: Number.isInteger(page) && page > 0 ? page : 1,
  };
}

export function queryOrders({ search, status, sort, descending, page }: OrderQuery, changes: Changes): OrderPage {
  const words = search.toLowerCase();
  const found = withChanges(changes).filter(
    (order) => (!status || order.status === status) && `${order.id} ${order.customer} ${order.city}`.toLowerCase().includes(words),
  );
  const direction = descending ? -1 : 1;
  found.sort((a, b) => {
    const order = sort === "total" ? a.total - b.total : a[sort].localeCompare(b[sort]);
    // Equal rows keep a fixed order, so none are repeated or missed between pages.
    return direction * (order || a.id.localeCompare(b.id));
  });
  const pageCount = Math.max(1, Math.ceil(found.length / PAGE_SIZE));
  const current = Math.min(page, pageCount);
  return { orders: found.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE), total: found.length, page: current, pageCount };
}

export function summarise(changes: Changes): Summary {
  const orders = withChanges(changes);
  const sold = orders.filter(({ status }) => status !== "cancelled");
  const salesOf = (list: Order[]) => list.reduce((sum, { total }) => sum + total, 0);
  return {
    sales: salesOf(sold),
    orders: sold.length,
    byMonth: MONTHS.map((month, i) => ({ month, sales: salesOf(sold.filter(({ date }) => Number(date.slice(5, 7)) === i + 1)) })),
    byStatus: Object.fromEntries(
      STATUS_KEYS.map((key) => [key, orders.filter(({ status }) => status === key).length]),
    ) as Summary["byStatus"],
  };
}
