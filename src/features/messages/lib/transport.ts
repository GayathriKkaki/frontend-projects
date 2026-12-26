import { findChat, type Message, type Status } from "./chats";

export type TransportEvent =
  | { type: "status"; id: string; status: Status }
  | { type: "typing"; chat: string; name: string | null }
  | { type: "message"; message: Message };

/** What the app needs from a live connection. A WebSocket version would have the same shape. */
export interface Transport {
  connect(onEvent: (event: TransportEvent) => void): void;
  disconnect(): void;
  /** Safe to call twice with the same message: the ID stops it being delivered twice. */
  send(message: Message): void;
}

/** Plays the part of the server and the other people. Nothing leaves the browser. */
export class DemoTransport implements Transport {
  private onEvent: ((event: TransportEvent) => void) | null = null;
  /** Events that happened while disconnected. A server would hold them too. */
  private missed: TransportEvent[] = [];
  private received = new Set<string>();
  private replies = 0;

  connect(onEvent: (event: TransportEvent) => void) {
    this.onEvent = onEvent;
    for (const event of this.missed.splice(0)) onEvent(event);
  }

  disconnect() {
    this.onEvent = null;
  }

  send(message: Message) {
    if (!this.onEvent || this.received.has(message.id)) return;
    this.received.add(message.id);
    const { id, chat: chatId } = message;
    const chat = findChat(chatId);
    if (!chat) return;

    const turn = this.replies++;
    const name = chat.people[turn % chat.people.length];
    this.later(250, () => ({ type: "status", id, status: "sent" }));
    this.later(700, () => ({ type: "status", id, status: "delivered" }));
    this.later(1300, () => ({ type: "status", id, status: "read" }));
    this.later(1600, () => ({ type: "typing", chat: chatId, name }));
    this.later(3200, () => ({ type: "typing", chat: chatId, name: null }));
    this.later(3200, () => ({
      type: "message",
      message: { id: `${id}/reply`, chat: chatId, from: name, text: chat.replies[turn % chat.replies.length], at: Date.now() },
    }));
  }

  private later(ms: number, makeEvent: () => TransportEvent) {
    setTimeout(() => {
      const event = makeEvent();
      if (this.onEvent) this.onEvent(event);
      else this.missed.push(event);
    }, ms);
  }
}
