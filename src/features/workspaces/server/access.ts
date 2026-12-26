import { recordsOf, type WorkRecord } from "./records";
import { findPerson, findTenant, roleCan, type Feature, type Permission, type Person, type Role, type Tenant } from "./tenants";

/** Amounts are left out, not just hidden, when the person may not see them. */
export type VisibleRecord = Omit<WorkRecord, "tenant" | "amount"> & { amount?: number };

export type Workspace = {
  tenant: Tenant;
  person: Person;
  role: Role;
  records: VisibleRecord[];
  can: (permission: Permission) => boolean;
  has: (feature: Feature) => boolean;
};

export type Access = { ok: true; workspace: Workspace } | { ok: false; status: 403 | 404; person: Person };

/** Every page, action and API request goes through here before it sees any tenant's data. */
export function openWorkspace(tenantId: string, personId: string | undefined, approvedIds: readonly string[] = []): Access {
  const person = findPerson(personId);
  const tenant = findTenant(tenantId);
  if (!tenant) return { ok: false, status: 404, person };
  if (!Object.hasOwn(person.roles, tenant.id)) return { ok: false, status: 403, person };

  const role = person.roles[tenant.id];
  const can = (permission: Permission) => roleCan(role, permission);
  const records = recordsOf(tenant.id, approvedIds).map(
    ({ id, title, client, date, amount, approved }): VisibleRecord => ({ id, title, client, date, approved, ...(can("see-amounts") && { amount }) }),
  );
  return { ok: true, workspace: { tenant, person, role, records, can, has: (feature) => tenant.features.includes(feature) } };
}
