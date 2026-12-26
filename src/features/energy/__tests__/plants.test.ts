import { filterPlants, summarize } from "@/features/energy/lib/plants";
import { NO_FILTERS } from "@/features/energy/lib/types";
import { samplePlants } from "./samplePlants";

const ids = (filters: Partial<typeof NO_FILTERS>) =>
  filterPlants(samplePlants, { ...NO_FILTERS, ...filters }).map((plant) => plant.id);

describe("filterPlants", () => {
  it("returns every plant when nothing is set", () => {
    expect(ids({})).toEqual(["1", "2", "3", "4"]);
  });

  it("matches any of the chosen fuels", () => {
    expect(ids({ fuels: ["Hydro", "Solar"] })).toEqual(["2", "3", "4"]);
  });

  it("includes plants exactly at the capacity limits", () => {
    expect(ids({ minMw: 500, maxMw: 1000 })).toEqual(["2", "3"]);
  });

  it("treats a minimum of 0 as a real limit", () => {
    expect(ids({ minMw: 0 })).toHaveLength(4);
  });

  it("searches names without case or outer spaces", () => {
    expect(ids({ query: "  mundra " })).toEqual(["1", "4"]);
  });

  it("combines filters", () => {
    expect(ids({ query: "mundra", fuels: ["Solar"] })).toEqual(["4"]);
  });
});

describe("summarize", () => {
  it("adds up capacity and the renewable share", () => {
    const summary = summarize(samplePlants);
    expect(summary.count).toBe(4);
    expect(summary.mw).toBe(5520);
    expect(summary.renewableShare).toBeCloseTo(1520 / 5520);
  });

  it("lists fuels by capacity and leaves out empty ones", () => {
    expect(summarize(samplePlants).byFuel).toEqual([
      { fuel: "Coal", mw: 4000, count: 1 },
      { fuel: "Hydro", mw: 1000, count: 1 },
      { fuel: "Solar", mw: 520, count: 2 },
    ]);
  });

  it("has no renewable share when there are no plants", () => {
    expect(summarize([])).toEqual({ count: 0, mw: 0, renewableShare: null, byFuel: [] });
  });
});
