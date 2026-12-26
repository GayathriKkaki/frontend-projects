/** One moment of a recording. Level is the volume from 0 to 1, and pitch is in hertz when a voice was clear. */
export type Frame = { at: number; level: number; pitch: number | null };

export type Voice = {
  /** Typical volume while speaking, in decibels below the loudest a microphone can record. */
  volume: number;
  /** Part of the talk spent silent, from 0 to 1. */
  pauses: number;
  longestPause: number;
  /** How far the voice moves between low and high notes, in semitones. */
  pitchRange: number | null;
};

const decibels = (level: number) => 20 * Math.log10(Math.max(level, 1e-6));

function percentile(values: number[], part: number) {
  const sorted = values.toSorted((a, b) => a - b);
  return sorted[Math.round((sorted.length - 1) * part)];
}

export const getLevel = (samples: Float32Array) =>
  Math.sqrt(samples.reduce((sum, value) => sum + value * value, 0) / samples.length);

/** Finds the note of a voice by looking for the delay at which the sound best repeats itself. */
export function detectPitch(samples: Float32Array, sampleRate: number): number | null {
  const shortest = Math.floor(sampleRate / 400);
  const longest = Math.min(Math.ceil(sampleRate / 75), samples.length >> 1);
  const size = samples.length - longest;
  const matches: number[] = [];
  for (let delay = shortest; delay <= longest; delay++) {
    let product = 0;
    let energy = 0;
    for (let i = 0; i < size; i++) {
      product += samples[i] * samples[i + delay];
      energy += samples[i] ** 2 + samples[i + delay] ** 2;
    }
    matches.push(energy > 0 ? (2 * product) / energy : 0);
  }
  const best = Math.max(...matches);
  if (best < 0.7) return null;
  // Twice the delay matches almost as well, so take the first strong peak rather than the very best one.
  const index = matches.findIndex(
    (match, i) => match >= best * 0.93 && match >= (matches[i - 1] ?? Infinity) && match >= (matches[i + 1] ?? Infinity),
  );
  return index < 0 ? null : sampleRate / (shortest + index);
}

/** Returns null when no voice was heard. */
export function summariseVoice(frames: Frame[]): Voice | null {
  if (frames.length < 10) return null;
  const loud = percentile(frames.map(({ level }) => decibels(level)), 0.9);
  if (loud < -55) return null;
  const isSpeech = ({ level }: Frame) => decibels(level) > Math.max(loud - 22, -60);

  // The quiet before the first word and after the last isn't a pause.
  const talk = frames.slice(frames.findIndex(isSpeech), frames.findLastIndex(isSpeech) + 1);
  const speech = talk.filter(isSpeech);
  let longestPause = 0;
  speech.forEach((frame, i) => {
    if (i > 0) longestPause = Math.max(longestPause, frame.at - speech[i - 1].at);
  });
  const notes = speech.flatMap(({ pitch }) => (pitch ? [12 * Math.log2(pitch)] : []));

  return {
    volume: percentile(speech.map(({ level }) => decibels(level)), 0.5),
    pauses: 1 - speech.length / talk.length,
    longestPause,
    pitchRange: notes.length < 10 ? null : percentile(notes, 0.9) - percentile(notes, 0.1),
  };
}
