import { readChanges, writeChanges } from "@/features/admin/server/changes";
import { findOrder } from "@/features/admin/server/orders";
import { isStatus } from "@/features/admin/types";

export async function PATCH(request: Request, { params }: RouteContext<"/api/admin/orders/[id]">) {
  const { id } = await params;
  const order = findOrder(id);
  if (!order) return Response.json({ error: "That order doesn't exist." }, { status: 404 });

  const body = await request.json().catch(() => null);
  const status: unknown = body?.status;
  if (!isStatus(status)) return Response.json({ error: "Choose a valid status." }, { status: 400 });

  // Removed first, so a repeated edit counts as the newest one.
  const changes = await readChanges();
  delete changes[id];
  await writeChanges({ ...changes, [id]: status });
  return Response.json({ ...order, status });
}
