import "server-only";
import { cookies } from "next/headers";
import { openWorkspace } from "./access";
import { findPerson } from "./tenants";

// This demo has no database or real accounts. The chosen person and their approvals are kept in cookies.
const PERSON = "workspace-person";
const APPROVED = "workspace-approved-";
const OPTIONS = { httpOnly: true, sameSite: "lax", maxAge: 60 * 60 * 24 * 30 } as const;

const readIds = (value: string | undefined) => (value ? value.split(".") : []);

export async function currentPerson() {
  return findPerson((await cookies()).get(PERSON)?.value);
}

export async function currentWorkspace(tenantId: string) {
  const jar = await cookies();
  return openWorkspace(tenantId, jar.get(PERSON)?.value, readIds(jar.get(APPROVED + tenantId)?.value));
}

export async function savePerson(id: string) {
  (await cookies()).set(PERSON, findPerson(id).id, OPTIONS);
}

export async function saveApproval(tenantId: string, recordId: string) {
  const jar = await cookies();
  const ids = new Set(readIds(jar.get(APPROVED + tenantId)?.value)).add(recordId);
  jar.set(APPROVED + tenantId, [...ids].join("."), OPTIONS);
}
