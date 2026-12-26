import { readChanges } from "@/features/admin/server/changes";
import { summarise } from "@/features/admin/server/orders";

export async function GET() {
  return Response.json(summarise(await readChanges()));
}
