export const TOPICS = [
  { id: "introduce", title: "Introduce yourself", prompt: "Say who you are, what you do and what you enjoy about it." },
  { id: "project", title: "Explain a project", prompt: "Describe something you made to a person who has never seen it." },
  { id: "place", title: "A place you know well", prompt: "Give a visitor three reasons to go there." },
  { id: "learned", title: "Something you learned", prompt: "Share a mistake and what you do differently now." },
  { id: "opinion", title: "Change my mind", prompt: "Pick a small everyday opinion and argue for it." },
];

export const findTopic = (id: string) => TOPICS.find((topic) => topic.id === id) ?? TOPICS[0];

/** Lets a visitor see the feedback without using a microphone. */
export const SAMPLE = {
  seconds: 30,
  /** Made up, as the sample has no sound. */
  voice: { volume: -27, pauses: 0.18, longestPause: 1.4, pitchRange: 3.1 },
  transcript:
    "Hello, um, my name is Asha and I teach science at a school near the coast. I actually started out as a lab assistant, but I found that I enjoyed explaining the experiments more than running them. Uh, last year my class built a small weather station, and you know, now they check it every morning before lessons begin. That is the part I like best.",
};
