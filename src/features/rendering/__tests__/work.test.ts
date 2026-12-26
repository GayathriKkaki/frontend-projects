import { countInTurns, countPrimes, frameReport } from "../lib/work";

describe("heavy work", () => {
  it("counts primes", () => {
    expect(countPrimes(0, 100)).toBe(25);
    expect(countPrimes(90, 100)).toBe(1);
  });

  it("gives the same answer in turns, and pauses on the way", async () => {
    let time = 0;
    const pause = jest.fn(async () => {});
    expect(await countInTurns(20_000, pause, () => (time += 5))).toBe(countPrimes(0, 20_000));
    expect(pause).toHaveBeenCalled();
  });
});

it("reports the longest gap and the frames it cost", () => {
  expect(frameReport([0, 16, 33, 133, 150])).toEqual({ longest: 100, missed: 5 });
  expect(frameReport([0])).toEqual({ longest: 0, missed: 0 });
});
