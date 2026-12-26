import { openWorkspace } from "../server/access";
import { recordsOf } from "../server/records";
import { people, tenants } from "../server/tenants";

const open = (tenant: string, person: string, approved?: string[]) => {
  const access = openWorkspace(tenant, person, approved);
  if (!access.ok) throw new Error(`Refused: ${access.status}`);
  return access.workspace;
};

describe("workspace access", () => {
  it("opens only for members", () => {
    for (const person of people) {
      for (const tenant of tenants) {
        const access = openWorkspace(tenant.id, person.id);
        expect(access.ok).toBe(tenant.id in person.roles);
        if (!access.ok) expect(access.status).toBe(403);
      }
    }
  });

  it("isn't fooled by unknown or built-in names", () => {
    expect(openWorkspace("nowhere", "omar")).toMatchObject({ ok: false, status: 404 });
    expect(openWorkspace("constructor", "omar")).toMatchObject({ ok: false, status: 404 });
  });

  it("returns only that tenant's records", () => {
    for (const { id } of tenants) expect(recordsOf(id, []).every(({ tenant }) => tenant === id)).toBe(true);
    expect(open("studio-kite", "omar").records.map(({ id }) => id)).toEqual(["SK-1", "SK-2", "SK-3"]);
  });

  it("leaves amounts out of what a viewer receives", () => {
    expect(open("harbour-clinic", "nadia").records[0].amount).toBe(80);
    expect(open("harbour-clinic", "priya").records.some((record) => "amount" in record)).toBe(false);
  });

  it("takes the role from this tenant, not from another one", () => {
    expect(open("harbour-clinic", "nadia").can("approve")).toBe(true);
    expect(open("studio-kite", "nadia").can("approve")).toBe(false);
  });

  it("ignores an approval saved for another tenant's record", () => {
    const approved = open("studio-kite", "omar", ["SK-2", "HC-2"]).records.filter((record) => record.approved);
    expect(approved.map(({ id }) => id)).toEqual(["SK-1", "SK-2"]);
  });
});
