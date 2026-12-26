import { useCallback, useSyncExternalStore } from "react";

type Cached = { raw: string | null; value: unknown };
const cache = new Map<string, Cached>();
const serverValues = new Map<string, unknown>();
/** Used when the browser blocks storage, so changes still last for this visit. */
const fallback = new Map<string, string>();
const listeners = new Set<() => void>();

function readRaw(key: string) {
  if (fallback.has(key)) return fallback.get(key) ?? null;
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function parseJson(raw: string | null): unknown {
  try {
    return JSON.parse(raw ?? "null");
  } catch {
    return null;
  }
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  window.addEventListener("storage", onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onChange);
  };
}

/**
 * State kept in local storage and shared by every component and tab that uses the same key.
 * `parse` turns whatever was saved, or null, into a valid value. Define it outside the component.
 */
export function useStored<T>(key: string, parse: (saved: unknown) => T): [T, (change: (value: T) => T) => void] {
  const read = useCallback(() => {
    const raw = readRaw(key);
    const hit = cache.get(key);
    if (hit && hit.raw === raw) return hit.value as T;
    const value = parse(parseJson(raw));
    cache.set(key, { raw, value });
    return value;
  }, [key, parse]);

  // The server has no saved values, so it draws the empty one.
  const readServer = useCallback(() => {
    if (!serverValues.has(key)) serverValues.set(key, parse(null));
    return serverValues.get(key) as T;
  }, [key, parse]);

  const value = useSyncExternalStore(subscribe, read, readServer);

  const update = useCallback(
    (change: (value: T) => T) => {
      const raw = JSON.stringify(change(read()));
      try {
        localStorage.setItem(key, raw);
        fallback.delete(key);
      } catch {
        fallback.set(key, raw);
      }
      listeners.forEach((listener) => listener());
    },
    [key, read],
  );

  return [value, update];
}
