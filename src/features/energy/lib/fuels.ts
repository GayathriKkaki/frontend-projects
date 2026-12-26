// This order is also the stacking order in the charts. The colours in globals.css
// were picked so that neighbours stay distinguishable for colour-blind readers.
export const FUELS = ["Hydro", "Coal", "Wind", "Solar", "Nuclear", "Biomass", "Gas", "Oil"] as const;

export type Fuel = (typeof FUELS)[number];

export const RENEWABLE: ReadonlySet<Fuel> = new Set<Fuel>(["Hydro", "Wind", "Solar", "Biomass"]);

export const isFuel = (value: string): value is Fuel => (FUELS as readonly string[]).includes(value);

/** CSS variable holding the fuel's colour, for example "--fuel-hydro". */
export const fuelVar = (fuel: Fuel) => `--fuel-${fuel.toLowerCase()}`;
export const fuelColor = (fuel: Fuel) => `var(${fuelVar(fuel)})`;
