import "server-only";
import { cookies } from "next/headers";
import { parseChanges, type Changes } from "./orders";

// The sample orders never change. Each visitor's edits sit in a cookie that ends
// with their browser session, so visitors can't affect each other.
const NAME = "admin-changes";
const MAX_CHANGES = 80;

export const readChanges = async () => parseChanges((await cookies()).get(NAME)?.value);

export async function writeChanges(changes: Changes) {
  // Keeps the newest edits, so the cookie stays within the browser's size limit.
  const kept = Object.fromEntries(Object.entries(changes).slice(-MAX_CHANGES));
  (await cookies()).set(NAME, JSON.stringify(kept), { path: "/api/admin", httpOnly: true, sameSite: "lax" });
}
