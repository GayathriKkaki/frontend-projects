import type { CSSProperties } from "react";
import { useState } from "react";
import { useAppDispatch, useAppSelector } from "../store";
import { chatOpened, selectChatList, selectOpenId } from "../store/messagesSlice";

const time = new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit" });
const day = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short" });
const formatWhen = (at: number) => (new Date(at).toDateString() === new Date().toDateString() ? time : day).format(at);

export default function ChatList() {
  const dispatch = useAppDispatch();
  const list = useAppSelector(selectChatList);
  const open = useAppSelector(selectOpenId);
  const [search, setSearch] = useState("");
  const shown = list.filter(({ name }) => name.toLowerCase().includes(search.trim().toLowerCase()));

  return (
    <nav className="messenger-list" aria-label="Chats">
      <input type="search" aria-label="Search chats" placeholder="Search chats" value={search} onChange={(event) => setSearch(event.target.value)} />
      <ul>
        {shown.map(({ id, name, tint, last, unread, typing, draft }) => (
          <li key={id}>
            <button type="button" className="messenger-chat" aria-current={id === open ? "true" : undefined} onClick={() => dispatch(chatOpened(id))}>
              <span className="avatar" style={{ "--tint": tint } as CSSProperties} aria-hidden="true">
                {name[0]}
              </span>
              <span className="messenger-chat-text">
                <span className="messenger-chat-name">{name}</span>
                <span className="messenger-preview">
                  {typing ? `${typing} is typing…` : draft && id !== open ? `Draft: ${draft}` : `${last?.from === "me" ? "You: " : ""}${last?.text ?? ""}`}
                </span>
              </span>
              <span className="messenger-chat-side">
                {last && <time dateTime={new Date(last.at).toISOString()}>{formatWhen(last.at)}</time>}
                {unread > 0 && (
                  <span className="unread">
                    {unread}
                    <span className="visually-hidden"> unread</span>
                  </span>
                )}
              </span>
            </button>
          </li>
        ))}
      </ul>
      {shown.length === 0 && <p className="note">No chats with that name.</p>}
    </nav>
  );
}
