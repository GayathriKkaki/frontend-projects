/** Everything that differs between customers is data. No component checks which tenant it is drawing. */
export type Tenant = {
  id: string;
  name: string;
  /** Dark enough for white text. */
  brand: string;
  locale: string;
  currency: string;
  /** What this customer calls a record. */
  words: { one: string; many: string; client: string };
  /** Parts that belong to the customer's plan. */
  features: readonly Feature[];
};
export type Feature = "insights" | "approvals";

export const tenants: Tenant[] = [
  {
    id: "harbour-clinic",
    name: "Harbour Clinic",
    brand: "#0c5f52",
    locale: "en-GB",
    currency: "GBP",
    words: { one: "appointment", many: "Appointments", client: "Patient" },
    features: ["insights", "approvals"],
  },
  {
    id: "studio-kite",
    name: "Studio Kite",
    brand: "#5b3ea8",
    locale: "en-IN",
    currency: "INR",
    words: { one: "project", many: "Projects", client: "Client" },
    features: ["insights", "approvals"],
  },
  {
    id: "green-basket",
    name: "Green Basket",
    brand: "#9a3412",
    locale: "de-DE",
    currency: "EUR",
    words: { one: "delivery", many: "Deliveries", client: "Shop" },
    features: ["approvals"],
  },
];

export const findTenant = (id: string) => tenants.find((tenant) => tenant.id === id);

export type Role = "viewer" | "editor" | "admin";
export type Permission = "see-amounts" | "approve" | "see-people";

const PERMISSIONS: Record<Role, readonly Permission[]> = {
  viewer: [],
  editor: ["see-amounts", "approve"],
  admin: ["see-amounts", "approve", "see-people"],
};
export const roleCan = (role: Role, permission: Permission) => PERMISSIONS[role].includes(permission);

/** One person can belong to several tenants, with a different role in each. */
export type Person = { id: string; name: string; roles: Record<string, Role> };

export const people: Person[] = [
  { id: "nadia", name: "Nadia", roles: { "harbour-clinic": "admin", "studio-kite": "viewer" } },
  { id: "omar", name: "Omar", roles: { "studio-kite": "admin" } },
  { id: "priya", name: "Priya", roles: { "green-basket": "editor", "harbour-clinic": "viewer" } },
];

export const findPerson = (id: string | undefined) => people.find((person) => person.id === id) ?? people[0];
