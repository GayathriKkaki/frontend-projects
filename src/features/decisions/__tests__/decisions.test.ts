import { decisions, defaultWeights, isTie, parseWeights, rank, smallestFlip, toRecord, type Decision } from "../lib/decisions";

const sample: Decision = {
  id: "sample",
  title: "Sample",
  question: "Which?",
  criteria: ["Speed", "Cost"],
  options: [
    { name: "Fast", scores: [5, 1], suits: "Races", cost: "Money" },
    { name: "Cheap", scores: [1, 4], suits: "Savings", cost: "Time" },
  ],
  usedHere: "",
};

describe("decisions", () => {
  it.each(decisions.map((decision) => [decision.id, decision] as const))("%s has a score for every criterion", (_, { criteria, options }) => {
    for (const { scores } of options) {
      expect(scores).toHaveLength(criteria.length);
      expect(scores.every((score) => score >= 1 && score <= 5)).toBe(true);
    }
  });

  it("ranks by weighted average", () => {
    expect(rank(sample, [1, 0]).map(({ option, score }) => [option.name, score])).toEqual([["Fast", 100], ["Cheap", 20]]);
    expect(rank(sample, [0, 1])[0].option.name).toBe("Cheap");
    expect(isTie(rank(sample, [0, 0]))).toBe(true);
  });

  it("finds the smallest change that gives a new winner", () => {
    // Fast 18, Cheap 15. One step on either slider is enough to put Cheap ahead.
    expect(smallestFlip(sample, [3, 3])).toEqual({ criterion: "Speed", from: 3, to: 2, winner: "Cheap" });
    expect(smallestFlip(sample, [0, 0])).toBeNull();
  });

  it("writes a record that names the winner and when to look again", () => {
    const record = toRecord(sample, [3, 3], "2026-01-01");
    expect(record).toContain("Fast. We accept this cost: Money.");
    expect(record).toContain('If "Speed" changes from 3 to 2, Cheap comes first.');
  });

  it("reads saved weights and drops ones that don't fit", () => {
    const [first, second] = decisions;
    const good = defaultWeights(first);
    expect(parseWeights({ [first.id]: good, [second.id]: [1], old: [3] })).toEqual({ [first.id]: good });
    expect(parseWeights(null)).toEqual({});
  });
});
