import { createEntityAdapter, createSelector, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { chats, HISTORY_SIZE, STATUSES, type Message, type Status } from "../lib/chats";

type ChatState = {
  unread: number;
  draft: string;
  typing: string | null;
  /** How many generated messages are still to load. */
  older: number;
};

const adapter = createEntityAdapter<Message>({ sortComparer: (a, b) => a.at - b.at });

const initialState = {
  messages: adapter.getInitialState(),
  chats: Object.fromEntries(chats.map(({ id }) => [id, { unread: 0, draft: "", typing: null, older: HISTORY_SIZE } as ChatState])),
  open: chats[0].id,
};

const slice = createSlice({
  name: "messenger",
  initialState,
  reducers: {
    historyLoaded(state, { payload }: PayloadAction<{ chat: string; messages: Message[]; older: number }>) {
      adapter.addMany(state.messages, payload.messages);
      state.chats[payload.chat].older = payload.older;
    },
    savedLoaded(state, { payload }: PayloadAction<Message[]>) {
      adapter.addMany(state.messages, payload);
    },
    chatOpened(state, { payload }: PayloadAction<string>) {
      state.open = payload;
      state.chats[payload].unread = 0;
    },
    draftChanged(state, { payload }: PayloadAction<string>) {
      state.chats[state.open].draft = payload;
    },
    messageSent(state, { payload }: PayloadAction<Message>) {
      adapter.addOne(state.messages, payload);
      state.chats[payload.chat].draft = "";
    },
    messageReceived(state, { payload }: PayloadAction<Message>) {
      // The same message can arrive again after a reconnection.
      if (state.messages.entities[payload.id]) return;
      adapter.addOne(state.messages, payload);
      if (state.open !== payload.chat) state.chats[payload.chat].unread += 1;
    },
    statusChanged(state, { payload }: PayloadAction<{ id: string; status: Status }>) {
      const message = state.messages.entities[payload.id];
      if (message?.status && STATUSES.indexOf(payload.status) > STATUSES.indexOf(message.status)) message.status = payload.status;
    },
    typingChanged(state, { payload }: PayloadAction<{ chat: string; name: string | null }>) {
      state.chats[payload.chat].typing = payload.name;
    },
  },
});

export const {
  historyLoaded,
  savedLoaded,
  chatOpened,
  draftChanged,
  messageSent,
  messageReceived,
  statusChanged,
  typingChanged,
} = slice.actions;
export default slice.reducer;

type State = { messenger: ReturnType<typeof slice.reducer> };
export const selectMessages = adapter.getSelectors((state: State) => state.messenger.messages).selectAll;
export const selectOpenId = (state: State) => state.messenger.open;
export const selectOpenChat = (state: State) => state.messenger.chats[state.messenger.open];
export const selectOpenMessages = createSelector([selectMessages, selectOpenId], (messages, open) => messages.filter(({ chat }) => chat === open));
export const selectWaiting = createSelector([selectMessages], (messages) => messages.filter(({ status }) => status === "waiting"));

/** Every chat with its last message, newest first. */
export const selectChatList = createSelector([selectMessages, (state: State) => state.messenger.chats], (messages, states) => {
  // Messages are in time order, so the last one written wins.
  const last = new Map(messages.map((message) => [message.chat, message]));
  return chats
    .map((chat) => ({ ...chat, ...states[chat.id], last: last.get(chat.id) }))
    .sort((a, b) => (b.last?.at ?? 0) - (a.last?.at ?? 0));
});
