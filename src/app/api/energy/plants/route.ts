import plants from "@/features/energy/data/plants.json";

/** Every power plant on the map. It never changes, so it is prepared once at build time. */
export async function GET() {
  return Response.json(plants);
}
