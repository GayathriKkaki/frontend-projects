"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import type { View, WeatherData } from "../lib/weather";
import { MAX_MESSAGES, MAX_QUESTION_LENGTH, parseEvent, type ChatMessage } from "./protocol";
import { QUICK_QUESTIONS, type QuickQuestion } from "./quickAnswers";

const GENERIC_ERROR = "Something went wrong. Please try again.";
/** An error whose message was written for the visitor. */
class ChatError extends Error {}

function ChatIcon() {
  return (
    <svg className="chat-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-7l-5 4v-4H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z" />
      <path d="M8 10.5h.01M12 10.5h.01M16 10.5h.01" />
    </svg>
  );
}

type Props = { data: WeatherData; view: View; onView: (view: Partial<View>) => void; aiEnabled: boolean };

/** Answers questions about the data and can change what the charts show. */
export default function Chat({ data, view, onView, aiEnabled }: Props) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const logRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const openRef = useRef<HTMLButtonElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => () => abortRef.current?.abort(), []);
  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [messages, error, open]);
  useEffect(() => {
    if (open) closeRef.current?.focus();
  }, [open]);

  function close() {
    setOpen(false);
    // The open button only exists once the panel has closed.
    requestAnimationFrame(() => openRef.current?.focus());
  }

  function answerQuickly({ question, answer }: QuickQuestion) {
    const { text, view: change } = answer(data, view);
    setError("");
    setMessages((before) => [...before, { role: "user", content: question }, { role: "assistant", content: text }]);
    if (change) onView(change);
  }

  async function ask(question: string) {
    // An odd number of messages, so the history starts and ends with a question.
    const history = [...messages, { role: "user" as const, content: question }].slice(-(MAX_MESSAGES - 1));
    const controller = new AbortController();
    abortRef.current = controller;
    setMessages((before) => [...before, { role: "user", content: question }]);
    setInput("");
    setError("");
    setBusy(true);

    let answer = "";
    let changed = false;
    const show = (content: string) =>
      setMessages((before) => [...(before.at(-1)?.role === "assistant" ? before.slice(0, -1) : before), { role: "assistant", content }]);

    try {
      const response = await fetch("/api/weather-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history, view }),
        signal: controller.signal,
      });
      if (!response.ok || !response.body) {
        const body = await response.json().catch(() => null);
        throw new ChatError(body?.error ?? GENERIC_ERROR);
      }

      const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
      let buffer = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        const lines = (buffer + value).split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          const event = parseEvent(line, view);
          if (event.type === "error") throw new ChatError(event.error);
          if (event.type === "view") {
            changed = true;
            onView(event.view);
          } else {
            answer += event.text;
            show(answer);
          }
        }
      }
      if (!answer) {
        if (!changed) throw new ChatError(GENERIC_ERROR);
        show("I've updated the charts.");
      }
    } catch (cause) {
      if (controller.signal.aborted) return;
      if (answer) {
        setError("The answer was cut off. Please ask again.");
      } else {
        // Nothing came back, so put the question in the box to be sent again.
        setMessages((before) => before.slice(0, -1));
        setInput(question);
        setError(cause instanceof ChatError ? cause.message : GENERIC_ERROR);
      }
    } finally {
      setBusy(false);
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    const question = input.trim();
    if (question && !busy) void ask(question);
  }

  const callout = (
    <div className="card chat-callout">
      <ChatIcon />
      <div>
        <h3>{aiEnabled ? "Ask the AI assistant" : "Ask the chat assistant"}</h3>
        <p className="note">Ask about the weather and it answers here, and changes the charts to match.</p>
      </div>
      <button type="button" className="button button-chat" onClick={() => setOpen(true)}>
        Open chat
      </button>
    </div>
  );

  if (!open) {
    return (
      <>
        {callout}
        <button ref={openRef} type="button" className="button button-chat chat-open" onClick={() => setOpen(true)}>
          <ChatIcon />
          Ask about this data
        </button>
      </>
    );
  }

  return (
    <>
      {callout}
      <aside className="card chat" aria-label="Ask about this data" onKeyDown={(event) => event.key === "Escape" && close()}>
        <div className="chart-toolbar">
          <h3>{aiEnabled ? "Ask the AI assistant" : "Ask about this data"}</h3>
          <button ref={closeRef} type="button" className="button" onClick={close}>
            Close
          </button>
        </div>

        <div ref={logRef} className="chat-log" role="log" aria-label="Conversation" aria-busy={busy} tabIndex={0}>
          {messages.length === 0 && (
            <p className="note">
              {aiEnabled ? "Ask a question or tell me what to show, such as “Compare wind in Mumbai and Chennai in July”." : "Pick a question to start."}
            </p>
          )}
          {messages.map(({ role, content }, i) => (
            <p key={i} className={`chat-message ${role}`}>
              {content}
            </p>
          ))}
          {busy && messages.at(-1)?.role === "user" && <p className="chat-message assistant">Thinking…</p>}
        </div>

        <div className="chips">
          {QUICK_QUESTIONS.map((item) => (
            <button key={item.question} type="button" className="chip" disabled={busy} onClick={() => answerQuickly(item)}>
              {item.question}
            </button>
          ))}
        </div>

        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}

        {aiEnabled ? (
          <>
            <form className="chat-form" onSubmit={submit}>
              <input
                value={input}
                onChange={(event) => setInput(event.target.value)}
                maxLength={MAX_QUESTION_LENGTH}
                placeholder="Type a question"
                aria-label="Your question"
                autoComplete="off"
              />
              <button type="submit" className="button button-primary" disabled={busy || !input.trim()}>
                Send
              </button>
            </form>
            <p className="note">
              Typed questions go to Anthropic&apos;s Claude, so don&apos;t share anything private. Its answers can be wrong.
            </p>
          </>
        ) : (
          <p className="note">These answers are worked out from the data, without AI. Typed questions aren&apos;t switched on yet.</p>
        )}
      </aside>
    </>
  );
}
