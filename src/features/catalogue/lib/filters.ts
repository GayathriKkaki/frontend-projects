export const CATEGORIES = ["Audio", "Cameras", "Kitchen", "Lighting", "Luggage", "Office", "Outdoor", "Toys"] as const;
export const BRANDS = ["Alder", "Brightside", "Corvid", "Dovetail", "Ember & Oak", "Fathom", "Greyling", "Halcyon", "Ironbark", "Juniper"] as const;
export const SORTS = { popular: "Most popular", "price-low": "Price, low to high", "price-high": "Price, high to low", rating: "Best rated" } as const;
export type Sort = keyof typeof SORTS;

export type Product = {
  id: number;
  name: string;
  brand: string;
  category: string;
  /** In rupees */
  price: number;
  /** Out of 5 */
  rating: number;
  reviews: number;
  stock: number;
};

export type Filters = {
  search: string;
  categories: string[];
  brands: string[];
  maxPrice: number | null;
  inStock: boolean;
  sort: Sort;
};

export type Page = { products: Product[]; total: number };
export type Facets = { categories: Record<string, number>; brands: Record<string, number> };

export const PAGE_SIZE = 48;

const pick = (params: URLSearchParams, key: string, allowed: readonly string[]) =>
  [...new Set(params.getAll(key))].filter((value) => allowed.includes(value)).sort();

/** Reads filters from a URL, for both the page and the API. Anything unknown is ignored. */
export function parseFilters(params: URLSearchParams): Filters {
  const sort = params.get("sort") ?? "";
  const maxPrice = Number(params.get("max"));
  return {
    search: (params.get("q") ?? "").trim().slice(0, 80),
    categories: pick(params, "category", CATEGORIES),
    brands: pick(params, "brand", BRANDS),
    maxPrice: Number.isInteger(maxPrice) && maxPrice > 0 ? maxPrice : null,
    inStock: params.get("stock") === "1",
    sort: Object.hasOwn(SORTS, sort) ? (sort as Sort) : "popular",
  };
}

/** The same filters always give the same text, which keeps URLs short and caches effective. */
export function serializeFilters({ search, categories, brands, maxPrice, inStock, sort }: Filters): string {
  const params = new URLSearchParams();
  if (search) params.set("q", search);
  for (const category of [...categories].sort()) params.append("category", category);
  for (const brand of [...brands].sort()) params.append("brand", brand);
  if (maxPrice) params.set("max", String(maxPrice));
  if (inStock) params.set("stock", "1");
  if (sort !== "popular") params.set("sort", sort);
  return params.toString();
}

const rupees = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
export const formatPrice = (price: number) => rupees.format(price);
export const formatCount = (count: number) => count.toLocaleString("en-IN");
