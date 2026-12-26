import { analyse, getWords, PACE_RANGE } from "./analyse";
import type { Voice } from "./voice";

export type Talk = { transcript: string; seconds: number; voice: Voice | null };
export type Check = { label: string; value: string; score: number; tip: string };
export type Category = { title: "Verbal" | "Vocal" | "Transcript"; about: string; score: number; checks: Check[] };
export type Report = { overall: number; categories: Category[] };

/** Scores rise from 0 to 100 between the first two numbers, and fall back to 0 between the last two. */
type Band = readonly [zero: number, good: number, stillGood: number, zeroAgain: number];

const LINKS = [
  "because", "so", "but", "first", "second", "then", "next", "finally", "however", "also", "although", "while",
  "since", "therefore", "instead", "before", "after", "for example", "for instance",
];
const WINDOW = 50;

export function rate(value: number, [zero, good, stillGood, zeroAgain]: Band) {
  const part =
    value < good ? (value - zero) / (good - zero) : value <= stillGood ? 1 : (zeroAgain - value) / (zeroAgain - stillGood);
  return Math.round(Math.min(1, Math.max(0, part)) * 100);
}

function check(label: string, amount: number, value: string, band: Band, tips: { low: string; good: string; high: string }): Check {
  const score = rate(amount, band);
  return { label, value, score, tip: score >= 80 ? tips.good : amount < band[1] ? tips.low : tips.high };
}

const average = (values: number[]) => Math.round(values.reduce((sum, value) => sum + value, 0) / values.length);

/** Longer talks always repeat more, so variety is measured 50 words at a time. */
function getVariety(words: string[]) {
  const parts: string[][] = [];
  for (let i = 0; i === 0 || i + WINDOW <= words.length; i += WINDOW) parts.push(words.slice(i, i + WINDOW));
  return parts.reduce((sum, part) => sum + new Set(part).size / part.length, 0) / parts.length;
}

/** Scores a talk with fixed rules. Returns null when there are too few words to judge. */
export function scoreTalk({ transcript, seconds, voice }: Talk): Report | null {
  const feedback = analyse(transcript, seconds);
  if (!feedback) return null;
  const words = getWords(transcript);
  const per100 = (count: number) => (count / words.length) * 100;
  const text = ` ${words.join("  ")} `;
  const links = LINKS.reduce((sum, link) => sum + text.split(` ${link.replace(" ", "  ")} `).length - 1, 0);
  const repeats = words.filter((word, i) => word === words[i - 1]).length;
  const variety = getVariety(words);

  const verbal = [
    check("Filler words", per100(feedback.fillerCount), String(feedback.fillerCount), [-1, 0, 1, 12], {
      low: "", good: "Very few fillers.", high: "Try a short silence in place of each filler.",
    }),
    check("Word variety", variety, `${Math.round(variety * 100)}% different`, [0.3, 0.65, 1, 2], {
      low: "You use the same words often. Try a few alternatives.", good: "A good range of words.", high: "",
    }),
    check("Repeated words", per100(repeats), String(repeats), [-1, 0, 0.5, 8], {
      low: "", good: "Hardly any words said twice in a row.", high: "Slow down slightly so you don't restart phrases.",
    }),
  ];

  const vocal = [
    check("Pace", feedback.wpm, `${feedback.wpm} words a minute`, [50, PACE_RANGE[0], PACE_RANGE[1], 250], {
      low: "A little slow. Try shorter pauses.", good: "A clear, comfortable pace.", high: "Quite fast. Pause between ideas.",
    }),
  ];
  if (voice) {
    vocal.push(
      check("Volume", voice.volume, `${Math.round(voice.volume)} dB`, [-60, -40, -8, 0], {
        low: "Quiet. Speak up or move closer to the microphone.", good: "Easy to hear.", high: "Very loud. Move back from the microphone.",
      }),
      check("Pauses", voice.pauses, `${Math.round(voice.pauses * 100)}% of the talk`, [-0.1, 0.06, 0.35, 0.75], {
        low: "Few pauses. Leave a moment after each idea.", good: "A natural amount of pausing.", high: "A lot of silence. Practise the links between ideas.",
      }),
      check("Longest pause", voice.longestPause, `${voice.longestPause.toFixed(1)} seconds`, [-1, 0, 2.5, 8], {
        low: "", good: "No long gaps.", high: "One long gap. A short note card can help.",
      }),
    );
    if (voice.pitchRange !== null) {
      vocal.push(
        check("Pitch range", voice.pitchRange, `${voice.pitchRange.toFixed(1)} semitones`, [0, 4, 14, 28], {
          low: "Quite flat. Lift your voice on important words.", good: "Your voice rises and falls well.", high: "Large jumps in pitch. Aim for a steadier tone.",
        }),
      );
    }
  }

  const content = [
    check("Length", words.length, `${words.length} words`, [0, 60, 1000, 2000], {
      low: "Short. Add an example or a reason.", good: "Enough to develop an idea.", high: "Long. Keep only the main points.",
    }),
    check("Linking words", per100(links), String(links), [-1, 2.5, 14, 30], {
      low: "Join ideas with words such as “because” or “for example”.", good: "Your ideas are well joined.", high: "Many linking words. Try some shorter sentences.",
    }),
  ];
  // Speech services often leave out full stops, and then sentences can't be measured.
  const sentences = transcript.split(/[.!?]+(?:\s|$)/).filter((sentence) => getWords(sentence).length > 0).length;
  if (/[.!?](?:\s|$)/.test(transcript)) {
    const length = words.length / sentences;
    content.push(
      check("Sentence length", length, `${Math.round(length)} words on average`, [1, 7, 20, 45], {
        low: "Very short sentences. Join some together.", good: "Sentences are easy to follow.", high: "Long sentences. Split them where you can.",
      }),
    );
  }

  const categories: Category[] = [
    { title: "Verbal", about: "The words you choose", score: average(verbal.map(({ score }) => score)), checks: verbal },
    { title: "Vocal", about: voice ? "How your voice sounds" : "Pace only, as no voice was measured", score: average(vocal.map(({ score }) => score)), checks: vocal },
    { title: "Transcript", about: "How the talk is put together", score: average(content.map(({ score }) => score)), checks: content },
  ];
  return { overall: average(categories.map(({ score }) => score)), categories };
}
