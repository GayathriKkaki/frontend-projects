import { chats, HISTORY_SIZE, historyPage, type Message } from "../lib/chats";
import type { Transport } from "../lib/transport";
import type { AppStore } from "./index";
import { historyLoaded, messageReceived, messageSent, selectWaiting, statusChanged, typingChanged } from "./messagesSlice";

/** Joins the store to a transport. Messages written while offline wait in the store, then go out in order. */
export function connect(store: AppStore, transport: Transport) {
  transport.connect((event) => {
    if (event.type === "status") store.dispatch(statusChanged(event));
    else if (event.type === "typing") store.dispatch(typingChanged(event));
    else store.dispatch(messageReceived(event.message));
  });
  for (const message of selectWaiting(store.getState())) transport.send(message);
}

export function sendMessage(store: AppStore, transport: Transport, text: string) {
  const message: Message = {
    id: crypto.randomUUID(),
    chat: store.getState().messenger.open,
    from: "me",
    text,
    at: Date.now(),
    status: "waiting",
  };
  store.dispatch(messageSent(message));
  transport.send(message);
}

export function loadOlder(store: AppStore, chatId: string) {
  const chat = chats.find(({ id }) => id === chatId);
  const { older } = store.getState().messenger.chats[chatId];
  if (!chat || older === 0) return;
  const messages = historyPage(chat, older, new Date().setHours(0, 0, 0, 0));
  store.dispatch(historyLoaded({ chat: chatId, messages, older: older - messages.length }));
}

/** The first page of every chat, for the previews in the list. */
export function loadFirstPages(store: AppStore) {
  for (const { id } of chats) if (store.getState().messenger.chats[id].older === HISTORY_SIZE) loadOlder(store, id);
}
