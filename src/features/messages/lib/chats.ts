/** Later statuses never go back to earlier ones, even if updates arrive out of order. */
export const STATUSES = ["waiting", "sent", "delivered", "read"] as const;
export type Status = (typeof STATUSES)[number];

export type Message = {
  id: string;
  chat: string;
  /** "me", or the name of the person who wrote it. */
  from: string;
  text: string;
  /** Milliseconds since 1970 */
  at: number;
  /** Only for my own messages. */
  status?: Status;
};

export type Chat = { id: string; name: string; people: string[]; tint: string; replies: string[] };

// Everyone here is made up, and so is everything they say.
export const chats: Chat[] = [
  {
    id: "asha",
    name: "Asha",
    people: ["Asha"],
    tint: "var(--fuel-wind)",
    replies: ["Sounds good!", "Give me ten minutes, just finishing lunch.", "Ha, I was about to say the same thing.", "Can you send me the address?"],
  },
  {
    id: "trek",
    name: "Weekend trek",
    people: ["Rohan", "Meera", "Sam"],
    tint: "var(--fuel-solar)",
    replies: ["I can bring the tent.", "Weather looks clear on Sunday.", "Who is driving?", "Count me in."],
  },
  {
    id: "landlord",
    name: "Mr Pinto (flat)",
    people: ["Mr Pinto"],
    tint: "var(--fuel-gas)",
    replies: ["Noted, thank you.", "The plumber will come tomorrow morning.", "Please keep the receipt."],
  },
  {
    id: "bookclub",
    name: "Book club",
    people: ["Lena", "Tariq"],
    tint: "var(--fuel-nuclear)",
    replies: ["No spoilers please, I'm on chapter nine.", "The ending surprised me.", "Same place next month?"],
  },
];

export const findChat = (id: string) => chats.find((chat) => chat.id === id);

const LINES = [
  "Are you free later?",
  "Yes, after six works for me.",
  "I found that photo from last year.",
  "Oh wow, we look so tired in it.",
  "Did you see the message about Saturday?",
  "Not yet, let me check.",
  "All sorted, thanks for your help.",
  "Running five minutes late, sorry!",
  "No problem, take your time.",
  "That café has moved, by the way. It's next to the station now, opposite the old post office.",
  "Good to know.",
  "Let's talk tomorrow.",
];

export const HISTORY_SIZE = 400;
export const HISTORY_PAGE = 30;
const isHistory = (id: string) => id.includes("/old-");

/**
 * Makes one page of older messages, ending just before `before`. A real app would ask its server.
 * The same position always gives the same message, so loading a page twice adds nothing new.
 */
export function historyPage(chat: Chat, before: number, startOfDay: number): Message[] {
  const from = Math.max(0, before - HISTORY_PAGE);
  return Array.from({ length: Math.max(0, before - from) }, (_, i) => {
    const index = from + i;
    const line = index + chat.name.length;
    const mine = line % 2 === 1;
    return {
      id: `${chat.id}/old-${index}`,
      chat: chat.id,
      from: mine ? "me" : chat.people[index % chat.people.length],
      text: LINES[line % LINES.length],
      at: startOfDay - (HISTORY_SIZE - index) * 97 * 60_000,
      ...(mine && { status: "read" as const }),
    };
  });
}

/** Reads saved messages, leaving out anything damaged. */
export function parseMessages(saved: unknown): Message[] {
  if (!Array.isArray(saved)) return [];
  return saved.filter(
    (item): item is Message =>
      typeof item === "object" &&
      item !== null &&
      ["id", "from", "text"].every((key) => typeof item[key] === "string") &&
      findChat(item.chat) !== undefined &&
      Number.isFinite(item.at) &&
      (item.status === undefined || STATUSES.includes(item.status)),
  );
}

const MAX_SAVED = 300;
/** The generated history can be made again, so only new messages are worth saving. */
export const messagesToSave = (messages: Message[]) => messages.filter(({ id }) => !isHistory(id)).slice(-MAX_SAVED);
