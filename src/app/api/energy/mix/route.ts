import mix from "@/features/energy/data/mix.json";

/** Electricity generated each year, by fuel. It never changes, so it is prepared once at build time. */
export async function GET() {
  return Response.json(mix);
}
