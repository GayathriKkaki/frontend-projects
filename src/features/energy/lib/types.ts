import type { Fuel } from "./fuels";

export type Plant = {
  id: string;
  name: string;
  fuel: Fuel;
  /** Capacity in megawatts */
  mw: number;
  lat: number;
  lng: number;
  owner?: string;
  /** Year the plant was commissioned */
  year?: number;
};

/** Electricity generated in one year, in terawatt-hours per fuel */
export type MixRow = { year: number } & Record<Fuel, number>;

export type Filters = {
  /** Empty means every fuel */
  fuels: Fuel[];
  minMw: number | null;
  maxMw: number | null;
  query: string;
};

export const NO_FILTERS: Filters = { fuels: [], minMw: null, maxMw: null, query: "" };
