import type { NextRequest } from "next/server";
import { readChanges } from "@/features/admin/server/changes";
import { parseQuery, queryOrders } from "@/features/admin/server/orders";

export async function GET(request: NextRequest) {
  return Response.json(queryOrders(parseQuery(request.nextUrl.searchParams), await readChanges()));
}
