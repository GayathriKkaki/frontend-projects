import type { NextRequest } from "next/server";
import { parseFilters } from "@/features/catalogue/lib/filters";
import { getFacets } from "@/features/catalogue/server/products";

export async function GET(request: NextRequest) {
  return Response.json(getFacets(parseFilters(request.nextUrl.searchParams)), {
    headers: { "Cache-Control": "public, max-age=60, stale-while-revalidate=300" },
  });
}
