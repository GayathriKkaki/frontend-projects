import { FUELS, isFuel } from "./fuels";
import type { Filters } from "./types";

function parseMw(value: string | null): number | null {
  if (value === null || value.trim() === "") return null;
  const number = Number(value);
  return Number.isFinite(number) && number >= 0 ? number : null;
}

/** Reads filters from a query string, ignoring anything that isn't valid. */
export function parseFilters(search: string): Filters {
  const params = new URLSearchParams(search);
  const wanted = new Set((params.get("fuel") ?? "").split(",").filter(isFuel));
  return {
    fuels: FUELS.filter((fuel) => wanted.has(fuel)),
    minMw: parseMw(params.get("min")),
    maxMw: parseMw(params.get("max")),
    query: (params.get("q") ?? "").slice(0, 100),
  };
}

/** Writes filters as a query string, leaving out the ones that aren't set. */
export function serializeFilters({ fuels, minMw, maxMw, query }: Filters): string {
  const params = new URLSearchParams();
  if (fuels.length > 0) params.set("fuel", fuels.join(","));
  if (minMw !== null) params.set("min", String(minMw));
  if (maxMw !== null) params.set("max", String(maxMw));
  if (query.trim()) params.set("q", query.trim());
  // Commas are safe in a query string, and the link reads better with them.
  return params.toString().replaceAll("%2C", ",");
}
