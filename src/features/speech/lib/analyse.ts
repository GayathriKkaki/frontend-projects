/** A commonly suggested range for a clear talk, in words per minute. */
export const PACE_RANGE = [120, 160] as const;
export const MIN_WORDS = 10;

// "Like" is left out: it is a normal word far too often to count reliably.
const FILLERS = ["um", "uh", "er", "hmm", "actually", "basically", "literally", "you know", "i mean"];

const VARIANTS: Record<string, string> = { umm: "um", uhh: "uh", erm: "er", hm: "hmm" };

export type Pace = "slow" | "good" | "fast";

export type Feedback = {
  words: number;
  wpm: number;
  pace: Pace;
  fillers: { word: string; count: number }[];
  fillerCount: number;
};

export function getWords(text: string): string[] {
  const words = text.toLowerCase().match(/[\p{L}\p{M}\p{N}]+(?:['’-][\p{L}\p{M}\p{N}]+)*/gu) ?? [];
  return words.map((word) => VARIANTS[word] ?? word);
}

/** Returns null when there is too little speech for the numbers to mean anything. */
export function analyse(transcript: string, seconds: number): Feedback | null {
  const words = getWords(transcript);
  if (words.length < MIN_WORDS || seconds <= 0) return null;

  // Padding with spaces matches whole words only, so "um" isn't found in "umbrella".
  // Each space is doubled so that repeats such as "um um" are both counted.
  const text = ` ${words.join("  ")} `;
  const fillers = FILLERS.map((word) => ({
    word,
    count: text.split(` ${word.replace(" ", "  ")} `).length - 1,
  }))
    .filter(({ count }) => count > 0)
    .sort((a, b) => b.count - a.count);

  const wpm = Math.round(words.length / (seconds / 60));
  const [low, high] = PACE_RANGE;
  return {
    words: words.length,
    wpm,
    pace: wpm < low ? "slow" : wpm > high ? "fast" : "good",
    fillers,
    fillerCount: fillers.reduce((sum, { count }) => sum + count, 0),
  };
}

const FILLER_PATTERN = new RegExp(
  `(?<![\\p{L}\\p{N}])(${[...FILLERS, ...Object.keys(VARIANTS)].map((word) => word.replace(" ", "[\\s,]+")).join("|")})(?![\\p{L}\\p{N}])`,
  "giu",
);

/** Splits a transcript so its filler words can be highlighted. */
export function markFillers(transcript: string) {
  // Splitting on a group keeps what it matched, at every second place.
  return transcript.split(FILLER_PATTERN).map((text, i) => ({ text, filler: i % 2 === 1 }));
}

export function formatDuration(seconds: number) {
  const whole = Math.floor(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}
