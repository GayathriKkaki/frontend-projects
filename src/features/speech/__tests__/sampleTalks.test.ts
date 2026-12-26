import { scoreTalk } from "../lib/score";
import { sampleTalks } from "../server/sampleTalks";

it("has sample talks whose scores rise over time", () => {
  const scores = sampleTalks.map(({ transcript, seconds, voice }) => scoreTalk({ transcript: transcript!, seconds, voice: voice! })!.overall);
  expect(scores).toHaveLength(4);
  expect(scores).toEqual(scores.toSorted((a, b) => a - b));
});
