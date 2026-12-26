export type WorkRecord = { tenant: string; id: string; title: string; client: string; date: string; amount: number; approved: boolean };

// One shared table, as in most multi-tenant databases: only the tenant column separates customers.
const rows: [tenant: string, id: string, title: string, client: string, date: string, amount: number, approved: boolean][] = [
  ["harbour-clinic", "HC-1", "First visit", "A. Lowe", "2026-01-12", 80, true],
  ["harbour-clinic", "HC-2", "Physiotherapy", "J. Marsh", "2026-01-13", 65, false],
  ["harbour-clinic", "HC-3", "Follow-up", "S. Okoro", "2026-01-13", 45, false],
  ["harbour-clinic", "HC-4", "Eye test", "D. Finch", "2026-01-15", 30, true],
  ["studio-kite", "SK-1", "Brand refresh", "Tiffin Trail", "2026-01-09", 240000, true],
  ["studio-kite", "SK-2", "Festival posters", "Lake City Arts", "2026-01-20", 85000, false],
  ["studio-kite", "SK-3", "App icons", "Paperplane Labs", "2026-01-28", 60000, false],
  ["green-basket", "GB-1", "Weekly vegetables", "Café Linde", "2026-01-11", 312.5, true],
  ["green-basket", "GB-2", "Bread and milk", "Hotel Aue", "2026-01-12", 148.2, false],
  ["green-basket", "GB-3", "Fruit boxes", "Kita Sonne", "2026-01-12", 96.8, false],
];

const table: WorkRecord[] = rows.map(([tenant, id, title, client, date, amount, approved]) => ({ tenant, id, title, client, date, amount, approved }));

/**
 * The only way to read the table. It needs a tenant before it returns anything, so no page
 * or API can forget to filter by one.
 */
export function recordsOf(tenant: string, approvedIds: readonly string[]): WorkRecord[] {
  return table.filter((record) => record.tenant === tenant).map((record) => ({ ...record, approved: record.approved || approvedIds.includes(record.id) }));
}
