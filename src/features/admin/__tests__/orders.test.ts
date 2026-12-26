import { findOrder, PAGE_SIZE, parseChanges, parseQuery, queryOrders, summarise } from "../server/orders";
import { STATUS_KEYS, type Order } from "../types";

const query = (text = "") => parseQuery(new URLSearchParams(text));

describe("orders API", () => {
  it("falls back to defaults for unknown options", () => {
    expect(query("status=lost&sort=__proto__&page=-2")).toEqual({ search: "", status: "", sort: "date", descending: true, page: 1 });
  });

  it("gives every order exactly once across the pages", () => {
    const first = queryOrders(query("sort=customer"), {});
    const ids = new Set<string>();
    for (let page = 1; page <= first.pageCount; page++) {
      for (const { id } of queryOrders({ ...query("sort=customer"), page }, {}).orders) ids.add(id);
    }
    expect(first.orders).toHaveLength(PAGE_SIZE);
    expect(ids.size).toBe(first.total);
  });

  it("searches, sorts by number and keeps the page in range", () => {
    const { orders, page, pageCount } = queryOrders(query("search=PUNE&sort=total&descending=false&page=999"), {});
    expect(page).toBe(pageCount);
    expect(orders.every(({ city }) => city === "Pune")).toBe(true);
    expect(orders).toEqual(orders.toSorted((a: Order, b: Order) => a.total - b.total));
  });

  it("applies a visitor's changes to the list and the summary", () => {
    const before = summarise({});
    const order = findOrder("ORD-1002")!;
    expect(order.status).not.toBe("cancelled");
    const after = summarise({ [order.id]: "cancelled" });
    expect(after.sales).toBe(before.sales - order.total);
    expect(after.byStatus.cancelled).toBe(before.byStatus.cancelled + 1);
    expect(STATUS_KEYS.reduce((sum, key) => sum + after.byStatus[key], 0)).toBe(240);
    expect(before.byMonth.reduce((sum, { sales }) => sum + sales, 0)).toBe(before.sales);
  });

  it("ignores damaged changes", () => {
    expect(parseChanges("{oops")).toEqual({});
    expect(parseChanges('{"ORD-1001":"shipped","ORD-1":"shipped","ORD-1002":"lost"}')).toEqual({ "ORD-1001": "shipped" });
  });
});
