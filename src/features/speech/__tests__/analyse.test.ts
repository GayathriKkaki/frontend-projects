import { analyse, formatDuration } from "../lib/analyse";

const words = (count: number) => Array(count).fill("word").join(" ");

describe("analyse", () => {
  it.each([
    [119, "slow"],
    [120, "good"],
    [160, "good"],
    [161, "fast"],
  ])("rates %i words in a minute as %s", (count, pace) => {
    expect(analyse(words(count), 60)).toMatchObject({ wpm: count, pace });
  });

  it("counts fillers, including repeats, phrases and other spellings", () => {
    const result = analyse("Um, um, umm so you know, I went, you know, to the shop. Uh.", 10);
    expect(result?.fillers).toEqual([
      { word: "um", count: 3 },
      { word: "you know", count: 2 },
      { word: "uh", count: 1 },
    ]);
    expect(result?.fillerCount).toBe(6);
  });

  it("doesn't count fillers inside longer words", () => {
    expect(analyse("The umbrella was under her hummus on the kitchen table today", 10)?.fillerCount).toBe(0);
  });

  it("gives no feedback on very short talks", () => {
    expect(analyse(words(9), 5)).toBeNull();
    expect(analyse("", 5)).toBeNull();
    expect(analyse(words(20), 0)).toBeNull();
  });
});

it("formats durations", () => {
  expect(formatDuration(5.9)).toBe("0:05");
  expect(formatDuration(180)).toBe("3:00");
});
