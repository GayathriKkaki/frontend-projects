"use client";

import { useRef, useState } from "react";
import { stopwatch } from "../lib/work";
import Results, { type Result } from "./Results";

const BOXES = 600;
const WAYS = [
  { key: "mixed", name: "Read, write, read, write" },
  { key: "batched", name: "All reads, then all writes" },
];

export default function LayoutThrash() {
  const area = useRef<HTMLDivElement>(null);
  const [results, setResults] = useState<Record<string, Result>>({});

  function run(key: string) {
    if (!area.current) return;
    const boxes = [...area.current.children] as HTMLElement[];
    const size = (width: number) => `${(width % 30) + 11}px`;
    // Start both ways from the same finished layout.
    for (const box of boxes) box.style.width = "";
    void area.current.offsetHeight;

    const elapsed = stopwatch();
    if (key === "mixed") {
      // Each read needs an up-to-date layout, and the write before it has just made it out of date.
      for (const box of boxes) box.style.width = size(box.offsetWidth);
    } else {
      const widths = boxes.map((box) => box.offsetWidth);
      boxes.forEach((box, i) => (box.style.width = size(widths[i])));
    }
    void area.current.offsetHeight;
    setResults((all) => ({ ...all, [key]: { value: Math.round((elapsed()) * 10) / 10 } }));
  }

  return (
    <section className="card" aria-labelledby="layout-heading">
      <h2 id="layout-heading">Reading and writing layout</h2>
      <p>
        Both buttons resize the same {BOXES} boxes. Asking for a size straight after changing one makes the browser work out the
        layout again, every time round the loop.
      </p>
      <div className="lab-boxes" ref={area} aria-hidden="true">
        {Array.from({ length: BOXES }, (_, i) => (
          <span key={i} />
        ))}
      </div>
      <div className="actions">
        {WAYS.map(({ key, name }) => (
          <button key={key} type="button" className="button" onClick={() => run(key)}>
            {name}
          </button>
        ))}
      </div>
      <Results label="Time taken" unit="ms" ways={WAYS} results={results} />
    </section>
  );
}
