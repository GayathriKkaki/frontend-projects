import { Fragment, memo, useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { findChat, type Message, type Status } from "../lib/chats";
import { useAppDispatch, useAppSelector } from "../store";
import { draftChanged, selectOpenChat, selectOpenId, selectOpenMessages } from "../store/messagesSlice";
import { useActions } from "./Messenger";

const STATUS_TEXT: Record<Status, string> = { waiting: "Waiting to send", sent: "Sent", delivered: "Delivered", read: "Read" };
const STATUS_ICON: Record<Status, string> = { waiting: "…", sent: "✓", delivered: "✓✓", read: "✓✓" };
const time = new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit" });
const day = new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "numeric", month: "long" });

/** Memoised, so a new message draws one bubble instead of all of them. */
const Bubble = memo(function Bubble({ message, showName }: { message: Message; showName: boolean }) {
  const { from, text, at, status } = message;
  return (
    <div className={from === "me" ? "bubble bubble-mine" : "bubble"}>
      {showName && <strong className="bubble-name">{from}</strong>}
      <p>{text}</p>
      <p className="bubble-meta">
        <time dateTime={new Date(at).toISOString()}>{time.format(at)}</time>
        {status && (
          <span className={`bubble-status ${status}`} title={STATUS_TEXT[status]}>
            <span aria-hidden="true">{STATUS_ICON[status]}</span>
            <span className="visually-hidden">{STATUS_TEXT[status]}</span>
          </span>
        )}
      </p>
    </div>
  );
});

export default function Conversation() {
  const dispatch = useAppDispatch();
  const { send, loadOlder } = useActions();
  const id = useAppSelector(selectOpenId);
  const messages = useAppSelector(selectOpenMessages);
  const { draft, typing, older } = useAppSelector(selectOpenChat);
  const chat = findChat(id)!;

  const log = useRef<HTMLDivElement>(null);
  /** What was on screen before the last change, to work out where to scroll afterwards. */
  const before = useRef({ id: "", first: "", last: "", height: 0, atEnd: true });
  const [missed, setMissed] = useState<string | null>(null);

  const first = messages[0]?.id ?? "";
  const newest = messages[messages.length - 1];

  useLayoutEffect(() => {
    const element = log.current;
    if (!element) return;
    const old = before.current;
    const last = newest?.id ?? "";
    if (old.id !== id || (old.last !== last && (old.atEnd || newest?.from === "me"))) {
      element.scrollTop = element.scrollHeight;
    } else if (old.first !== first) {
      // Older messages were added above. Stay on the same message.
      element.scrollTop += element.scrollHeight - old.height;
    } else if (old.atEnd) {
      element.scrollTop = element.scrollHeight;
    }
    const atEnd = isAtEnd(element);
    if (old.id === id && old.last !== last && !atEnd) setMissed(last);
    before.current = { id, first, last, height: element.scrollHeight, atEnd };
  }, [id, first, newest, typing]);

  function onScroll() {
    const element = log.current;
    if (!element) return;
    before.current.atEnd = isAtEnd(element);
    if (before.current.atEnd) setMissed(null);
    if (element.scrollTop < 80 && older > 0) loadOlder(id);
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (draft.trim()) send(draft.trim());
  }

  return (
    <div className="conversation">
      <header>
        <h2>{chat.name}</h2>
        <p className="note">{chat.people.length > 1 ? `${chat.people.join(", ")} and you` : "Made-up contact"}</p>
      </header>

      <div className="conversation-log" ref={log} onScroll={onScroll} tabIndex={0} role="log" aria-label={`Messages in ${chat.name}`}>
        {older > 0 ? (
          <button type="button" className="link-button" onClick={() => loadOlder(id)}>
            Load older messages
          </button>
        ) : (
          <p className="note">This is the start of the chat.</p>
        )}
        {messages.map((message, i) => {
          const previous = messages[i - 1];
          const newDay = !previous || new Date(previous.at).toDateString() !== new Date(message.at).toDateString();
          return (
            <Fragment key={message.id}>
              {newDay && <p className="conversation-day">{day.format(message.at)}</p>}
              <Bubble message={message} showName={chat.people.length > 1 && message.from !== "me" && (newDay || previous?.from !== message.from)} />
            </Fragment>
          );
        })}
        {typing && <p className="note">{typing} is typing…</p>}
      </div>

      {missed && missed === newest?.id && (
        <button type="button" className="button conversation-jump" onClick={() => log.current?.scrollTo({ top: log.current.scrollHeight })}>
          New message ↓
        </button>
      )}

      <form className="chat-form" onSubmit={submit}>
        <input
          aria-label={`Message ${chat.name}`}
          placeholder="Write a message"
          autoComplete="off"
          maxLength={2000}
          value={draft}
          onChange={(event) => dispatch(draftChanged(event.target.value))}
        />
        <button type="submit" className="button button-primary" disabled={!draft.trim()}>
          Send
        </button>
      </form>
    </div>
  );
}

const isAtEnd = (element: HTMLElement) => element.scrollHeight - element.scrollTop - element.clientHeight < 60;
