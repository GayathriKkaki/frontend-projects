import { blendSpeed, chooseQuality, nextSegment, type Quality } from "../lib/streaming";
import { parseProgress, resumeTime } from "../lib/saved";
import { findVideo, searchVideos, upNext, videos } from "../lib/videos";

const quality = (height: number, bitrate: number): Quality => ({ height, bitrate, width: 0, codecs: "", segments: 12 });
const [low, middle, high] = [quality(240, 200_000), quality(480, 500_000), quality(720, 1_000_000)];
const all = [low, middle, high];

describe("choosing a quality", () => {
  it("starts low, before any speed is known", () => expect(chooseQuality(all, null, 0, null)).toBe(low));
  it("leaves a margin below the measured speed", () => {
    expect(chooseQuality(all, 1_100_000, 6, low)).toBe(middle);
    expect(chooseQuality(all, 1_300_000, 6, low)).toBe(high);
  });
  it("waits for a few seconds of video before going up", () => expect(chooseQuality(all, 5_000_000, 2, low)).toBe(low));
  it("rides out a slow moment when plenty is ready", () => {
    expect(chooseQuality(all, 300_000, 6, high)).toBe(high);
    expect(chooseQuality(all, 300_000, 4, high)).toBe(low);
  });
  it("still plays when even the lowest is too much", () => expect(chooseQuality(all, 10_000, 1, high)).toBe(low));
  it("smooths the speed", () => {
    expect(blendSpeed(null, 1000, 2)).toBe(500);
    expect(blendSpeed(1000, 500, 1)).toBeCloseTo(714, 0);
  });
  it("notices a slowdown within a few pieces, even after a very fast start", () => {
    let speed = 200_000_000;
    for (let i = 0; i < 4; i++) speed = blendSpeed(speed, 600_000, 2);
    expect(chooseQuality(all, speed, 5, high)).toBe(low);
  });
});

describe("choosing the next piece", () => {
  it("fills gaps from the current time on", () => {
    expect(nextSegment([240, 240, null, null], 0, 2)).toBe(2);
    expect(nextSegment([null, null, 240, null], 5, 2)).toBe(3);
  });
  it("stops when enough is ready or nothing is left", () => {
    expect(nextSegment([240, 240, 240, null], 0, 2)).toBeNull();
    expect(nextSegment([240, 240], 0, 2)).toBeNull();
  });
});

describe("videos", () => {
  it("have unique IDs", () => expect(new Set(videos.map(({ id }) => id)).size).toBe(videos.length));
  it("are found by every word and by category", () => {
    expect(searchVideos("train window", null).map(({ title }) => title)).toEqual(["Last train through the city", "The sound of a sleeper train"]);
    expect(searchVideos("", "Space").every(({ category }) => category === "Space")).toBe(true);
  });
  it("suggest the same channel first, and never the video itself", () => {
    const video = findVideo("night-windows")!;
    expect(upNext(video)[0].channel).toBe(video.channel);
    expect(upNext(video)).not.toContain(video);
  });
  it("resume where you stopped, unless it was nearly over", () => {
    expect([undefined, 1, 10, 23].map(resumeTime)).toEqual([0, 0, 10, 0]);
    expect(parseProgress({ a: 5, b: "5", c: 900, d: null })).toEqual({ a: 5 });
    expect(parseProgress([1])).toEqual({});
  });
});
