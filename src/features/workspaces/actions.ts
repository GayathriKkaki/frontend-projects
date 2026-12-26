"use server";

import { currentWorkspace, saveApproval, savePerson } from "./server/session";

export async function choosePerson(form: FormData) {
  await savePerson(String(form.get("person") ?? ""));
}

/** Checks access again. Hiding a button isn't protection, because anyone can send this request. */
export async function approveRecord(tenantId: string, recordId: string) {
  const access = await currentWorkspace(tenantId);
  if (!access.ok) return;
  const { workspace } = access;
  if (!workspace.has("approvals") || !workspace.can("approve") || !workspace.records.some(({ id }) => id === recordId)) return;
  await saveApproval(workspace.tenant.id, recordId);
}
