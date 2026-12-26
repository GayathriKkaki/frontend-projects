import { analyse } from "../lib/analyse";
import type { Voice } from "../lib/voice";
import type { Attempt } from "../store/attemptsSlice";

type Row = { day: number; topicId: string; seconds: number; voice: Voice; transcript: string };

// Made up. Each talk is a little better than the one before, so the progress charts have a story to show.
const rows: Row[] = [
  {
    day: 1, topicId: "introduce", seconds: 14,
    voice: { volume: -43, pauses: 0.42, longestPause: 4.1, pitchRange: 1.6 },
    transcript: "Um, hello, I am, uh, Ravi and I, um, work in a bakery. I basically make make bread. Um, it is, you know, nice.",
  },
  {
    day: 4, topicId: "place", seconds: 15,
    voice: { volume: -36, pauses: 0.33, longestPause: 3.2, pitchRange: 2.4 },
    transcript: "The lake near my town is, um, a good place to visit. You can walk around it, and uh, there are birds in winter. I actually go there every Sunday with my sister.",
  },
  {
    day: 8, topicId: "learned", seconds: 20,
    voice: { volume: -31, pauses: 0.24, longestPause: 2.4, pitchRange: 3.3 },
    transcript: "Last year I burned forty loaves because I trusted my memory and not the timer. So now I write down every time and temperature. It takes, um, one extra minute, but it saves a whole morning of work.",
  },
  {
    day: 12, topicId: "project", seconds: 26,
    voice: { volume: -27, pauses: 0.2, longestPause: 1.8, pitchRange: 4.6 },
    transcript: "I built a small website for our bakery. First, customers choose their bread. Then they pick a time to collect it. Before this, people waited in a long queue, and some left without buying anything. Now, for example, Saturday mornings are calm because most orders are ready early.",
  },
];

export const sampleTalks: Attempt[] = rows.flatMap(({ day, ...talk }) => {
  const feedback = analyse(talk.transcript, talk.seconds);
  if (!feedback) return [];
  const { words, wpm, fillerCount } = feedback;
  return [{ ...talk, at: Date.UTC(2025, 10, day, 12), words, wpm, fillerCount }];
});
