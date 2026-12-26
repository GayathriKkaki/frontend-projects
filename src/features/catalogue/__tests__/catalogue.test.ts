import { visibleRange } from "@/components/useVirtualRows";
import { PAGE_SIZE, parseFilters, serializeFilters } from "../lib/filters";
import { getFacets, getPage, PRODUCT_COUNT } from "../server/products";

const filters = (text = "") => parseFilters(new URLSearchParams(text));

describe("filters in the URL", () => {
  it("come back the same, in one fixed order", () => {
    const text = "q=lamp&category=Lighting&category=Office&brand=Alder&max=5000&stock=1&sort=rating";
    expect(serializeFilters(filters(text))).toBe(text);
    expect(serializeFilters(filters("category=Office&category=Lighting"))).toBe("category=Lighting&category=Office");
  });
  it("ignore anything unknown", () => expect(serializeFilters(filters("category=Cars&max=-4&sort=toString&stock=yes"))).toBe(""));
});

describe("products", () => {
  it("are split into pages with no gaps or repeats", () => {
    const query = filters("category=Toys&brand=Alder&sort=rating");
    const { total } = getPage(query, 0);
    const ids = Array.from({ length: Math.ceil(total / PAGE_SIZE) }, (_, page) => getPage(query, page).products.map(({ id }) => id)).flat();
    expect(ids).toHaveLength(total);
    expect(new Set(ids).size).toBe(total);
    expect(getPage(query, 9999).products).toEqual([]);
  });
  it("match every filter", () => {
    const { products } = getPage(filters("q=pro+kettle&max=5000&stock=1&sort=price-low"), 0);
    expect(products.length).toBeGreaterThan(0);
    expect(products.every(({ name, price, stock }) => /Pro .*Kettle/.test(name) && price <= 5000 && stock > 0)).toBe(true);
    expect(products.map(({ price }) => price)).toEqual(products.map(({ price }) => price).sort((a, b) => a - b));
  });
  it("counts what each choice would show", () => {
    const sum = (counts: Record<string, number>) => Object.values(counts).reduce((a, b) => a + b, 0);
    expect(sum(getFacets(filters()).categories)).toBe(PRODUCT_COUNT);
    const { categories, brands } = getFacets(filters("category=Toys"));
    expect(sum(categories)).toBe(PRODUCT_COUNT);
    expect(sum(brands)).toBe(getPage(filters("category=Toys"), 0).total);
  });
});

describe("visible rows", () => {
  it("covers what is in view, plus a margin, and stays inside the list", () => {
    expect(visibleRange(1000, 500, 100, 1000, 2)).toEqual({ start: 8, end: 17 });
    expect(visibleRange(0, 500, 100, 3, 2)).toEqual({ start: 0, end: 3 });
    expect(visibleRange(5000, 500, 100, 3, 1)).toEqual({ start: 1, end: 3 });
    expect(visibleRange(0, 500, 100, 0, 2)).toEqual({ start: 0, end: 0 });
  });
});
