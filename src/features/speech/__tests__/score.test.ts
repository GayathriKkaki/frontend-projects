import { rate, scoreTalk } from "../lib/score";
import { SAMPLE } from "../lib/topics";
import { detectPitch, summariseVoice, type Frame } from "../lib/voice";

describe("scoreTalk", () => {
  it("lowers the verbal score for fillers and the vocal score for a flat, quiet voice", () => {
    const base = scoreTalk(SAMPLE)!;
    const fillers = scoreTalk({ ...SAMPLE, transcript: SAMPLE.transcript.replaceAll(" the ", " um the ") })!;
    const flat = scoreTalk({ ...SAMPLE, voice: { ...SAMPLE.voice, volume: -55, pitchRange: 0.5 } })!;
    expect(fillers.categories[0].score).toBeLessThan(base.categories[0].score);
    expect(flat.categories[1].score).toBeLessThan(base.categories[1].score);
    expect(flat.categories[0].score).toBe(base.categories[0].score);
  });

  it("gives no score for a few words", () => expect(scoreTalk({ ...SAMPLE, transcript: "Too short" })).toBeNull());

  it("rates values between and outside the limits", () => {
    expect([-5, 5, 10, 20, 25, 99].map((value) => rate(value, [0, 10, 20, 30]))).toEqual([0, 50, 100, 100, 50, 0]);
  });
});

describe("voice", () => {
  const tone = (hertz: number) => Float32Array.from({ length: 2048 }, (_, i) => 0.3 * Math.sin((2 * Math.PI * hertz * i) / 48000));

  it.each([100, 150, 220, 330])("finds a %i Hz note", (hertz) => {
    expect(Math.abs(detectPitch(tone(hertz), 48000)! - hertz) / hertz).toBeLessThan(0.02);
  });

  it("finds no note in silence", () => expect(detectPitch(new Float32Array(2048), 48000)).toBeNull());

  it("measures pauses inside the talk, not the quiet around it", () => {
    const frame = (level: number, i: number): Frame => ({ at: i / 10, level, pitch: level > 0.01 ? 150 : null });
    const levels = [...Array(20).fill(0), ...Array(30).fill(0.1), ...Array(20).fill(0), ...Array(50).fill(0.1), ...Array(20).fill(0)];
    const voice = summariseVoice(levels.map(frame))!;
    expect(voice.pauses).toBeCloseTo(0.2);
    expect(voice.longestPause).toBeCloseTo(2.1);
    expect(voice.pitchRange).toBe(0);
    expect(summariseVoice(Array(50).fill(0).map(frame))).toBeNull();
  });
});
