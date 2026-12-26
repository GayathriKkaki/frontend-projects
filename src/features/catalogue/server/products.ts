import { BRANDS, CATEGORIES, PAGE_SIZE, type Facets, type Filters, type Page, type Product } from "../lib/filters";

export const PRODUCT_COUNT = 20_000;

const NOUNS: Record<(typeof CATEGORIES)[number], string[]> = {
  Audio: ["Headphones", "Speaker", "Turntable", "Microphone", "Radio"],
  Cameras: ["Compact Camera", "Tripod", "Lens", "Camera Strap", "Light Meter"],
  Kitchen: ["Kettle", "Cast Iron Pan", "Knife Set", "Blender", "Spice Rack"],
  Lighting: ["Desk Lamp", "Floor Lamp", "Lantern", "String Lights", "Reading Light"],
  Luggage: ["Cabin Case", "Backpack", "Weekend Bag", "Wash Bag", "Packing Cubes"],
  Office: ["Desk Chair", "Notebook", "Monitor Stand", "Pen Set", "Desk Mat"],
  Outdoor: ["Tent", "Camp Stove", "Sleeping Bag", "Water Bottle", "Hammock"],
  Toys: ["Building Blocks", "Wooden Train", "Puzzle", "Kite", "Board Game"],
};
const STYLES = ["Classic", "Mini", "Pro", "Fold", "Studio", "Travel", "Lite", "Heritage", "Everyday", "Max"];

/** Random-looking numbers that are the same every time, so every server has the same products. */
function makeRandom(seed: number) {
  return () => {
    seed = (seed * 48271) % 2147483647;
    return seed / 2147483647;
  };
}

function makeProducts(): Product[] {
  const random = makeRandom(4711);
  const pick = <T,>(items: readonly T[]) => items[Math.floor(random() * items.length)];
  return Array.from({ length: PRODUCT_COUNT }, (_, i) => {
    const category = pick(CATEGORIES);
    const brand = pick(BRANDS);
    return {
      id: i + 1,
      name: `${brand} ${pick(STYLES)} ${pick(NOUNS[category])} ${100 + Math.floor(random() * 900)}`,
      brand,
      category,
      // Squared, so most products are cheap and a few are expensive.
      price: 199 + Math.floor(random() ** 2 * 400) * 100,
      rating: Math.round((2.8 + random() * 2.2) * 10) / 10,
      reviews: Math.floor(random() ** 3 * 5000),
      stock: random() < 0.12 ? 0 : 1 + Math.floor(random() * 60),
    };
  });
}

let made: Product[] | undefined;
/** Made on first use, so importing this file costs nothing. */
const allProducts = () => (made ??= makeProducts());

type Skip = "categories" | "brands";

function matcher({ search, categories, brands, maxPrice, inStock }: Filters, skip?: Skip) {
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  return (product: Product) => {
    if (skip !== "categories" && categories.length && !categories.includes(product.category)) return false;
    if (skip !== "brands" && brands.length && !brands.includes(product.brand)) return false;
    if (maxPrice && product.price > maxPrice) return false;
    if (inStock && product.stock === 0) return false;
    if (!words.length) return true;
    const text = `${product.name} ${product.category}`.toLowerCase();
    return words.every((word) => text.includes(word));
  };
}

const ORDER: Record<Filters["sort"], (a: Product, b: Product) => number> = {
  popular: (a, b) => b.reviews - a.reviews,
  "price-low": (a, b) => a.price - b.price,
  "price-high": (a, b) => b.price - a.price,
  rating: (a, b) => b.rating - a.rating || b.reviews - a.reviews,
};

export function getPage(filters: Filters, page: number): Page {
  const found = allProducts().filter(matcher(filters));
  // Ties are settled by ID, so no product is repeated or missed between pages.
  found.sort((a, b) => ORDER[filters.sort](a, b) || a.id - b.id);
  return { products: found.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE), total: found.length };
}

/** How many products each choice would show. A group ignores its own ticks, so its other choices don't all fall to zero. */
export function getFacets(filters: Filters): Facets {
  const count = (skip: Skip, key: "category" | "brand", names: readonly string[]) => {
    const counts = Object.fromEntries(names.map((name) => [name, 0]));
    const matches = matcher(filters, skip);
    for (const product of allProducts()) if (matches(product)) counts[product[key]] += 1;
    return counts;
  };
  return { categories: count("categories", "category", CATEGORIES), brands: count("brands", "brand", BRANDS) };
}
