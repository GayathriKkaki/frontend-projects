import { currentWorkspace } from "@/features/workspaces/server/session";

export async function GET(_request: Request, { params }: RouteContext<"/api/workspaces/[tenant]/records">) {
  const access = await currentWorkspace((await params).tenant);
  if (!access.ok) {
    const error = access.status === 404 ? "There is no such workspace." : "You are not a member of this workspace.";
    return Response.json({ error }, { status: access.status });
  }
  // Answers differ by person, so they must never be stored in a shared cache.
  return Response.json({ records: access.workspace.records }, { headers: { "Cache-Control": "private, no-store" } });
}
