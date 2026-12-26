import type { NextRequest } from "next/server";
import { parseFilters } from "@/features/catalogue/lib/filters";
import { getPage } from "@/features/catalogue/server/products";

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const page = Number(params.get("page") ?? 0);
  if (!Number.isInteger(page) || page < 0) return Response.json({ error: "Page must be a whole number from 0." }, { status: 400 });
  // Every visitor gets the same answer, so a CDN can keep it for a while.
  return Response.json(getPage(parseFilters(params), page), { headers: { "Cache-Control": "public, max-age=60, stale-while-revalidate=300" } });
}
