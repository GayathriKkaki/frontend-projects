import "server-only";
import { cookies } from "next/headers";
import { isStatus, type Task } from "./tasks";

// This demo has no database. Each task is kept in its own cookie, so visitors
// only see their own tasks. A real app would swap this file for database calls.
const PREFIX = "task-";
const OPTIONS = { path: "/tasks", httpOnly: true, sameSite: "lax", maxAge: 60 * 60 * 24 * 90 } as const;
/** Servers reject requests whose cookies are too large. */
const MAX_TOTAL_SIZE = 10_000;

function parseTask(id: string, value: string): Task | null {
  try {
    const { title, notes, status, due } = JSON.parse(value) as Record<string, unknown>;
    if (typeof title !== "string" || typeof notes !== "string" || typeof due !== "string" || !isStatus(status)) return null;
    return { id, title, notes, status, due };
  } catch {
    return null;
  }
}

export async function listTasks(): Promise<Task[]> {
  const all = (await cookies()).getAll();
  return all.flatMap(({ name, value }) => (name.startsWith(PREFIX) ? (parseTask(name.slice(PREFIX.length), value) ?? []) : []));
}

export async function getTask(id: string): Promise<Task | null> {
  const cookie = (await cookies()).get(PREFIX + id);
  return cookie ? parseTask(id, cookie.value) : null;
}

/** Adds or replaces a task. Returns false when there is no room left. */
export async function saveTask({ id, ...values }: Task): Promise<boolean> {
  const jar = await cookies();
  const name = PREFIX + id;
  const value = JSON.stringify(values);
  const others = jar.getAll().filter((cookie) => cookie.name !== name);
  const size = [...others, { name, value }].reduce((sum, cookie) => sum + cookie.name.length + encodeURIComponent(cookie.value).length, 0);
  if (size > MAX_TOTAL_SIZE) return false;
  jar.set(name, value, OPTIONS);
  return true;
}

export async function removeTask(id: string) {
  (await cookies()).delete({ name: PREFIX + id, path: OPTIONS.path });
}
