import type { Plant } from "@/features/energy/lib/types";

const at = { lat: 20, lng: 78 };

export const samplePlants: Plant[] = [
  { id: "1", name: "Mundra TPP", fuel: "Coal", mw: 4000, ...at },
  { id: "2", name: "Tehri", fuel: "Hydro", mw: 1000, ...at },
  { id: "3", name: "Bhadla Solar", fuel: "Solar", mw: 500, ...at },
  { id: "4", name: "Mundra Solar", fuel: "Solar", mw: 20, ...at },
];
