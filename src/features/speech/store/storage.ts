import type { Attempt } from "./attemptsSlice";

const KEY = "speech-attempts";
const NUMBERS = ["at", "seconds", "words", "wpm", "fillerCount"] as const;

function isAttempt(value: unknown): value is Attempt {
  if (typeof value !== "object" || value === null) return false;
  const item = value as Record<string, unknown>;
  return typeof item.topicId === "string" && NUMBERS.every((key) => Number.isFinite(item[key]));
}

/** Ignores anything damaged or left by an older version. */
export function loadAttempts(): Attempt[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(saved) ? saved.filter(isAttempt) : [];
  } catch {
    return [];
  }
}

export function storeAttempts(attempts: Attempt[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(attempts));
  } catch {
    // Storage can be blocked or full. Progress still shows for this visit.
  }
}
