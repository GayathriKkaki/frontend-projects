import type { Attempt } from "./attemptsSlice";

const KEY = "speech-attempts";
const NUMBERS = ["at", "seconds", "words", "wpm", "fillerCount"] as const;

function isAttempt(value: unknown): value is Attempt {
  if (typeof value !== "object" || value === null) return false;
  const item = value as Record<string, unknown>;
  if (item.transcript !== undefined && typeof item.transcript !== "string") return false;
  if (item.voice != null && !isVoice(item.voice)) return false;
  return typeof item.topicId === "string" && NUMBERS.every((key) => Number.isFinite(item[key]));
}

function isVoice(value: unknown) {
  if (typeof value !== "object" || value === null) return false;
  const voice = value as Record<string, unknown>;
  return ["volume", "pauses", "longestPause"].every((key) => Number.isFinite(voice[key])) && (voice.pitchRange === null || Number.isFinite(voice.pitchRange));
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
