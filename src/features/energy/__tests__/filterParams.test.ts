import { parseFilters, serializeFilters } from "@/features/energy/lib/filterParams";
import { NO_FILTERS, type Filters } from "@/features/energy/lib/types";

describe("filter links", () => {
  it("gives back the same filters after writing and reading", () => {
    const filters: Filters = { fuels: ["Hydro", "Solar"], minMw: 0, maxMw: 99.5, query: "A & B" };
    expect(parseFilters(serializeFilters(filters))).toEqual(filters);
  });

  it("writes nothing when no filters are set", () => {
    expect(serializeFilters(NO_FILTERS)).toBe("");
  });

  it("writes a readable link", () => {
    expect(serializeFilters({ ...NO_FILTERS, fuels: ["Wind", "Solar"], minMw: 100 })).toBe(
      "fuel=Wind,Solar&min=100",
    );
  });

  it("ignores values that aren't valid", () => {
    expect(parseFilters("?fuel=Coal,Magic&min=abc&max=-5")).toEqual({ ...NO_FILTERS, fuels: ["Coal"] });
  });
});
