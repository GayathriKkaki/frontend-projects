/** Counts primes in [from, to). Slow on purpose: it is the "heavy work" in the experiment. */
export function countPrimes(from: number, to: number) {
  let count = 0;
  for (let n = Math.max(2, from); n < to; n++) {
    let prime = true;
    for (let d = 2; d * d <= n; d++) {
      if (n % d === 0) {
        prime = false;
        break;
      }
    }
    if (prime) count++;
  }
  return count;
}

export const LIMIT = 3_000_000;
const STEP = 4_000;
/** Leaves about half of each 16 ms frame for the browser. */
const BUDGET = 8;

const nextTurn = () => new Promise<void>((resolve) => setTimeout(resolve));

/** Does the same work in short turns, letting the browser draw and respond between them. */
export async function countInTurns(limit: number, pause: () => Promise<void> = nextTurn, now = () => performance.now()) {
  let count = 0;
  let began = now();
  for (let from = 0; from < limit; from += STEP) {
    count += countPrimes(from, Math.min(limit, from + STEP));
    if (now() - began > BUDGET) {
      await pause();
      began = now();
    }
  }
  return count;
}

/** Starts timing. Call the result for the milliseconds since. */
export function stopwatch() {
  const began = performance.now();
  return () => performance.now() - began;
}

/** The longest gap between frames, and how many 60-a-second frames were missed. */
export function frameReport(times: number[]) {
  const gaps = times.slice(1).map((time, i) => time - times[i]);
  return {
    longest: Math.round(Math.max(0, ...gaps)),
    missed: gaps.reduce((sum, gap) => sum + Math.max(0, Math.round(gap / (1000 / 60)) - 1), 0),
  };
}
