"use client";

import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useVirtualRows } from "@/components/useVirtualRows";
import { stopwatch } from "../lib/work";
import Results, { type Result } from "./Results";

const COUNT = 10_000;
const ROW_HEIGHT = 44;
const WAYS = [
  { key: "all", name: "Every row" },
  { key: "skip", name: "Every row, with content-visibility" },
  { key: "window", name: "Only the rows in view" },
];

const Row = ({ index }: { index: number }) => (
  <>
    <strong>Row {(index + 1).toLocaleString("en-IN")}</strong>
    <span className="note">Group {(index % 12) + 1}</span>
  </>
);

export default function LongList() {
  const [shown, setShown] = useState<string | null>(null);
  const [results, setResults] = useState<Record<string, Result>>({});
  const area = useRef<HTMLDivElement>(null);

  async function run(key: string) {
    // Start each way from an empty page.
    flushSync(() => setShown(null));
    await new Promise(requestAnimationFrame);
    await new Promise((resolve) => setTimeout(resolve));

    const elapsed = stopwatch();
    flushSync(() => setShown(key));
    // The first callback runs before the frame is drawn, and the task after it runs once it has been.
    await new Promise(requestAnimationFrame);
    await new Promise<void>((resolve) => {
      const { port1, port2 } = new MessageChannel();
      port1.onmessage = () => {
        port1.close();
        resolve();
      };
      port2.postMessage(null);
    });
    const value = Math.round(elapsed());
    const elements = area.current?.querySelectorAll("*").length ?? 0;
    setResults((all) => ({ ...all, [key]: { value, detail: `${elements.toLocaleString("en-IN")} elements` } }));
  }

  return (
    <section className="card" aria-labelledby="list-heading">
      <h2 id="list-heading">Long lists</h2>
      <p>
        Show {COUNT.toLocaleString("en-IN")} rows three ways. CSS <code>content-visibility</code> skips layout and paint for rows
        out of view. Drawing only the rows in view also skips creating them, but the browser&apos;s own page search can&apos;t find
        the rest.
      </p>
      <div className="actions">
        {WAYS.map(({ key, name }) => (
          <button key={key} type="button" className="button" aria-pressed={shown === key} onClick={() => run(key)}>
            {name}
          </button>
        ))}
        {shown && (
          <button type="button" className="link-button" onClick={() => setShown(null)}>
            Hide the list
          </button>
        )}
      </div>
      <Results label="Time to show the list" unit="ms" ways={WAYS} results={results} />
      <div ref={area}>
        {shown === "window" ? (
          <WindowedRows />
        ) : (
          shown && (
            <div className="lab-list" tabIndex={0} role="region" aria-label="Rows">
              <ul className={shown === "skip" ? "lab-list-skip" : undefined}>
                {Array.from({ length: COUNT }, (_, i) => (
                  <li key={i}>
                    <Row index={i} />
                  </li>
                ))}
              </ul>
            </div>
          )
        )}
      </div>
    </section>
  );
}

function WindowedRows() {
  const { ref, onScroll, range } = useVirtualRows(4);
  const { start, end } = range(COUNT, ROW_HEIGHT);
  return (
    <div className="lab-list" ref={ref} onScroll={onScroll} tabIndex={0} role="region" aria-label="Rows">
      <ul style={{ height: COUNT * ROW_HEIGHT, paddingTop: start * ROW_HEIGHT }}>
        {Array.from({ length: Math.max(0, end - start) }, (_, i) => (
          <li key={start + i} aria-setsize={COUNT} aria-posinset={start + i + 1}>
            <Row index={start + i} />
          </li>
        ))}
      </ul>
    </div>
  );
}
