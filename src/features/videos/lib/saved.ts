import { CLIP_SECONDS } from "./videos";

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);

/** Seconds watched, by video ID. */
export function parseProgress(saved: unknown): Record<string, number> {
  if (!isRecord(saved)) return {};
  return Object.fromEntries(
    Object.entries(saved).filter((entry): entry is [string, number] => typeof entry[1] === "number" && entry[1] > 0 && entry[1] <= CLIP_SECONDS),
  );
}

export const parseLikes = (saved: unknown): string[] => (Array.isArray(saved) ? saved.filter((id) => typeof id === "string") : []);

export type Comment = { id: string; video: string; text: string };

export const parseComments = (saved: unknown): Comment[] =>
  Array.isArray(saved)
    ? saved.filter(
        (item): item is Comment =>
          isRecord(item) && typeof item.id === "string" && typeof item.video === "string" && typeof item.text === "string",
      )
    : [];

/** Where to carry on from. A video that is nearly over starts again. */
export const resumeTime = (seconds: number | undefined) => (seconds && seconds > 2 && seconds < CLIP_SECONDS - 2 ? seconds : 0);
