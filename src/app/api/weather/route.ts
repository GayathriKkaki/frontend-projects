import weather from "@/features/weather/data/weather.json";

/** Hourly weather for four cities. It never changes, so it is prepared once at build time. */
export async function GET() {
  return Response.json(weather);
}
