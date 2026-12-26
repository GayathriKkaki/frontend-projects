export type Option = {
  name: string;
  /** One score from 1 to 5 for each criterion, in the same order. */
  scores: number[];
  suits: string;
  cost: string;
};
export type Decision = { id: string; title: string; question: string; criteria: string[]; options: Option[]; usedHere: string };

export const MAX_WEIGHT = 5;
export const DEFAULT_WEIGHT = 3;

// The scores are judgement calls, meant to start a discussion rather than end it.
export const decisions: Decision[] = [
  {
    id: "rendering",
    title: "Where to render pages",
    question: "Should pages be built ahead of time, on the server for each request, or in the browser?",
    criteria: ["Fast first view", "Found by search engines", "Fresh, personal data", "Rich interaction", "Low server cost"],
    options: [
      { name: "Built ahead of time", scores: [5, 5, 1, 3, 5], suits: "Content that is the same for everyone", cost: "Changes wait for a rebuild or a refresh" },
      { name: "Server, for each request", scores: [4, 5, 5, 3, 2], suits: "Personal or fast-changing pages", cost: "Every visit uses the server" },
      { name: "In the browser", scores: [2, 2, 4, 5, 5], suits: "Tools used for a long time after login", cost: "Nothing shows until the JavaScript has loaded" },
    ],
    usedHere: "Bookshop pages are built ahead of time, Task Board renders on the server, and Offline Notes runs in the browser.",
  },
  {
    id: "state",
    title: "Where to keep state",
    question: "Where should data that several components need be kept?",
    criteria: ["Little code", "Easy to debug", "Handles server data", "Can be shared as a link", "Works for complex changes"],
    options: [
      { name: "React state and context", scores: [5, 3, 1, 1, 2], suits: "A few values that rarely change", cost: "Wide redraws and tangled updates as it grows" },
      { name: "The URL", scores: [4, 5, 1, 5, 1], suits: "Filters, tabs and searches", cost: "Only small, simple values fit" },
      { name: "Redux Toolkit", scores: [2, 5, 4, 1, 5], suits: "Many parts that change together", cost: "More concepts to learn" },
      { name: "A server-data cache", scores: [4, 4, 5, 1, 2], suits: "Data that belongs to an API", cost: "You must decide when data is out of date" },
    ],
    usedHere: "Product Catalogue keeps filters in the URL and products in a cache. Chat Messenger uses Redux Toolkit.",
  },
  {
    id: "live-updates",
    title: "How to get live updates",
    question: "How should the browser hear about something new on the server?",
    criteria: ["Quick delivery", "Simple to run", "Sends both ways", "Works through any network", "Handles many users"],
    options: [
      { name: "Ask every few seconds", scores: [1, 5, 2, 5, 2], suits: "Updates that can be a little late", cost: "Many requests that return nothing" },
      { name: "Server-sent events", scores: [4, 4, 1, 4, 4], suits: "Feeds, progress and streamed text", cost: "Only the server can send" },
      { name: "WebSocket", scores: [5, 2, 5, 3, 4], suits: "Chat, games and shared editing", cost: "Reconnecting and scaling are your job" },
    ],
    usedHere: "Chat Messenger hides its connection behind an interface that a WebSocket could fill. The weather assistant streams its answers.",
  },
  {
    id: "api",
    title: "What kind of API",
    question: "How should the frontend ask for data?",
    criteria: ["Simple to start", "Easy to cache", "Fetches only what is needed", "Types from end to end", "Open to other clients"],
    options: [
      { name: "REST", scores: [5, 5, 2, 2, 5], suits: "Public APIs and simple resources", cost: "Some screens need several requests" },
      { name: "GraphQL", scores: [2, 2, 5, 4, 4], suits: "Many screens that need different shapes", cost: "Caching and query limits take work" },
      { name: "Server functions", scores: [5, 2, 4, 5, 1], suits: "One team that owns both sides", cost: "Other apps can't easily use them" },
    ],
    usedHere: "Admin Dashboard uses REST, Bookshop uses GraphQL, and Task Board uses Server Actions.",
  },
  {
    id: "structure",
    title: "How to split a large app",
    question: "How should the code be divided when several teams work on it?",
    criteria: ["Teams release alone", "Consistent design", "Small downloads", "Easy to change across areas", "Simple to run"],
    options: [
      { name: "One app, split by feature", scores: [1, 5, 5, 5, 5], suits: "One to a few teams", cost: "Everyone releases together" },
      { name: "One repository, many packages", scores: [3, 4, 4, 4, 3], suits: "Several apps that share code", cost: "Build tools need looking after" },
      { name: "Micro-frontends", scores: [5, 2, 2, 1, 1], suits: "Many teams that must release alone", cost: "Repeated code and harder testing" },
    ],
    usedHere: "This site is one app split by feature. Each project has its own folder and could be moved out.",
  },
];

export type Weights = Record<string, number[]>;

/** Reads saved weights, ignoring any that no longer fit a decision. */
export function parseWeights(saved: unknown): Weights {
  if (typeof saved !== "object" || saved === null) return {};
  const all = saved as Record<string, unknown>;
  return Object.fromEntries(
    decisions.flatMap(({ id, criteria }) => {
      const weights = all[id];
      const valid =
        Array.isArray(weights) &&
        weights.length === criteria.length &&
        weights.every((weight) => Number.isInteger(weight) && weight >= 0 && weight <= MAX_WEIGHT);
      return valid ? [[id, weights as number[]]] : [];
    }),
  );
}

export const defaultWeights = ({ criteria }: Decision) => criteria.map(() => DEFAULT_WEIGHT);

/** Weighted averages from 0 to 100, best first. All are 0 when nothing matters. */
export function rank({ options }: Decision, weights: number[]) {
  const most = weights.reduce((sum, weight) => sum + weight, 0) * 5;
  return options
    .map((option) => ({ option, score: most === 0 ? 0 : (option.scores.reduce((sum, score, i) => sum + score * weights[i], 0) / most) * 100 }))
    .sort((a, b) => b.score - a.score);
}

const EPSILON = 1e-9;
export const isTie = (ranking: ReturnType<typeof rank>) => ranking[0].score - ranking[1].score < EPSILON;

export type Flip = { criterion: string; from: number; to: number; winner: string };

/** The smallest change to one weight that would give a different clear winner. */
export function smallestFlip(decision: Decision, weights: number[]): Flip | null {
  const ranking = rank(decision, weights);
  if (isTie(ranking)) return null;
  const current = ranking[0].option;
  let best: Flip | null = null;
  decision.criteria.forEach((criterion, i) => {
    for (let to = 0; to <= MAX_WEIGHT; to++) {
      const size = Math.abs(to - weights[i]);
      if (size === 0 || (best && size >= Math.abs(best.to - best.from))) continue;
      const changed = rank(decision, weights.map((weight, j) => (j === i ? to : weight)));
      if (changed[0].option !== current && !isTie(changed)) best = { criterion, from: weights[i], to, winner: changed[0].option.name };
    }
  });
  return best;
}

/** A short decision record, in the format many teams keep beside their code. */
export function toRecord(decision: Decision, weights: number[], date: string) {
  const ranking = rank(decision, weights);
  const flip = smallestFlip(decision, weights);
  const [{ option: winner }] = ranking;
  return [
    `# ${decision.title}`,
    "",
    `Date: ${date}`,
    "Status: Proposed",
    "",
    "## Question",
    "",
    decision.question,
    "",
    "## What matters",
    "",
    ...decision.criteria.map((criterion, i) => `- ${criterion}: ${weights[i]} of ${MAX_WEIGHT}`),
    "",
    "## Options",
    "",
    ...ranking.map(({ option, score }) => `- ${option.name} (${Math.round(score)} of 100). Suits: ${option.suits}. Cost: ${option.cost}.`),
    "",
    "## Decision",
    "",
    isTie(ranking) ? "No clear winner yet." : `${winner.name}. We accept this cost: ${winner.cost}.`,
    ...(flip ? ["", "## When to look again", "", `If "${flip.criterion}" changes from ${flip.from} to ${flip.to}, ${flip.winner} comes first.`] : []),
    "",
  ].join("\n");
}
