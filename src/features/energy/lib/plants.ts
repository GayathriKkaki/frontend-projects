import { FUELS, RENEWABLE, type Fuel } from "./fuels";
import type { Filters, Plant } from "./types";

export function filterPlants(plants: Plant[], { fuels, minMw, maxMw, query }: Filters): Plant[] {
  const text = query.trim().toLowerCase();
  return plants.filter(
    (plant) =>
      (fuels.length === 0 || fuels.includes(plant.fuel)) &&
      (minMw === null || plant.mw >= minMw) &&
      (maxMw === null || plant.mw <= maxMw) &&
      (text === "" || plant.name.toLowerCase().includes(text)),
  );
}

export type FuelTotal = { fuel: Fuel; mw: number; count: number };

export type Summary = {
  count: number;
  mw: number;
  /** Share of capacity from 0 to 1, or null when there are no plants */
  renewableShare: number | null;
  /** Largest capacity first, without fuels that have no plants */
  byFuel: FuelTotal[];
};

export function summarize(plants: Plant[]): Summary {
  const totals = new Map<Fuel, FuelTotal>(FUELS.map((fuel) => [fuel, { fuel, mw: 0, count: 0 }]));
  for (const plant of plants) {
    const total = totals.get(plant.fuel)!;
    total.mw += plant.mw;
    total.count += 1;
  }
  const byFuel = [...totals.values()].filter((t) => t.count > 0).sort((a, b) => b.mw - a.mw);
  const mw = byFuel.reduce((sum, t) => sum + t.mw, 0);
  const renewable = byFuel.filter((t) => RENEWABLE.has(t.fuel)).reduce((sum, t) => sum + t.mw, 0);
  return { count: plants.length, mw, renewableShare: mw > 0 ? renewable / mw : null, byFuel };
}
