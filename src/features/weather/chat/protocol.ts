import { mergeView, type View } from "../lib/weather";

// Shared by the chat box (browser) and the chat API (server).
export const MAX_QUESTION_LENGTH = 500;
export const MAX_ANSWER_LENGTH = 8000;
export const MAX_MESSAGES = 12;

export type ChatMessage = { role: "user" | "assistant"; content: string };

/** The API answers with one of these as JSON on each line. */
export type ChatEvent = { type: "text"; text: string } | { type: "view"; view: View } | { type: "error"; error: string };

/** Turns must alternate, starting and ending with the visitor. */
export function parseMessages(value: unknown): ChatMessage[] | null {
  if (!Array.isArray(value) || value.length % 2 === 0 || value.length > MAX_MESSAGES) return null;
  const messages: ChatMessage[] = [];
  for (const [i, message] of value.entries()) {
    const role = i % 2 === 0 ? "user" : "assistant";
    const content: unknown = message?.content;
    if (message?.role !== role || typeof content !== "string" || !content.trim()) return null;
    if (content.length > (role === "user" ? MAX_QUESTION_LENGTH : MAX_ANSWER_LENGTH)) return null;
    messages.push({ role, content });
  }
  return messages;
}

export function parseEvent(line: string, view: View): ChatEvent {
  const event = JSON.parse(line) as ChatEvent;
  if (event.type !== "view") return event;
  const merged = mergeView(event.view, view);
  if (!merged) throw new Error("The chat sent a view that can't be shown");
  return { type: "view", view: merged };
}
