"use client";

import { createContext, useContext, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { Provider } from "react-redux";
import { messagesToSave, parseMessages } from "../lib/chats";
import { DemoTransport } from "../lib/transport";
import { makeStore } from "../store";
import { connect, loadFirstPages, loadOlder, sendMessage } from "../store/connection";
import { savedLoaded, selectMessages } from "../store/messagesSlice";
import ChatList from "./ChatList";
import Conversation from "./Conversation";

const KEY = "messages";

type Actions = { send: (text: string) => void; loadOlder: (chat: string) => void };
const ActionsContext = createContext<Actions | null>(null);

export function useActions() {
  const actions = useContext(ActionsContext);
  if (!actions) throw new Error("useActions needs to be inside Messenger");
  return actions;
}

function subscribeOnline(onChange: () => void) {
  window.addEventListener("online", onChange);
  window.addEventListener("offline", onChange);
  return () => {
    window.removeEventListener("online", onChange);
    window.removeEventListener("offline", onChange);
  };
}

export default function Messenger() {
  const [store] = useState(makeStore);
  const [transport] = useState(() => new DemoTransport());
  const [paused, setPaused] = useState(false);
  const [ready, setReady] = useState(false);
  const hasNetwork = useSyncExternalStore(subscribeOnline, () => navigator.onLine, () => true);
  const online = hasNetwork && !paused;

  // Times and saved messages are only known in the browser, so chats load after the page appears.
  useEffect(() => {
    try {
      store.dispatch(savedLoaded(parseMessages(JSON.parse(localStorage.getItem(KEY) ?? "[]"))));
    } catch {
      // Storage can be blocked or damaged. Chats still work for this visit.
    }
    loadFirstPages(store);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- shows the chats once they exist
    setReady(true);

    let last = selectMessages(store.getState());
    return store.subscribe(() => {
      const messages = selectMessages(store.getState());
      if (messages === last) return;
      last = messages;
      try {
        localStorage.setItem(KEY, JSON.stringify(messagesToSave(messages)));
      } catch {
        // As above.
      }
    });
  }, [store]);

  useEffect(() => {
    if (!ready || !online) return;
    connect(store, transport);
    return () => transport.disconnect();
  }, [store, transport, ready, online]);

  const actions = useMemo<Actions>(
    () => ({ send: (text) => sendMessage(store, transport, text), loadOlder: (chat) => loadOlder(store, chat) }),
    [store, transport],
  );

  return (
    <Provider store={store}>
      <ActionsContext value={actions}>
        <section aria-label="Messenger">
          <div className="actions">
            <label className="checkbox">
              <input type="checkbox" checked={paused} onChange={(event) => setPaused(event.target.checked)} />
              Go offline
            </label>
            <p className="note" role="status">
              {online ? "Connected" : "Offline. New messages will be sent when you reconnect."}
            </p>
          </div>
          {ready ? (
            <div className="card messenger">
              <ChatList />
              <Conversation />
            </div>
          ) : (
            <p className="card messenger-loading">Loading chats…</p>
          )}
        </section>
      </ActionsContext>
    </Provider>
  );
}
