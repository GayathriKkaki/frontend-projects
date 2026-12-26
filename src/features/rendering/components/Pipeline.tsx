"use client";

import { useState } from "react";

const STAGES = [
  { name: "JavaScript", does: "Your code changes the page." },
  { name: "Style", does: "The browser works out which CSS applies to each element." },
  { name: "Layout", does: "It works out sizes and positions." },
  { name: "Paint", does: "It draws text, colours and shadows into layers." },
  { name: "Composite", does: "The graphics chip stacks the layers into one picture." },
];
const CHANGES = [
  { name: "width", skips: [] as string[], advice: "Everything after it may move, so every step runs. Avoid animating it." },
  { name: "background-color", skips: ["Layout"], advice: "Nothing moves, so layout is skipped." },
  { name: "transform", skips: ["Layout", "Paint"], advice: "The finished layer is just moved. This is the best choice for animation." },
  { name: "opacity", skips: ["Layout", "Paint"], advice: "Like transform, it only changes how a finished layer is shown." },
];

export default function Pipeline() {
  const [chosen, setChosen] = useState(CHANGES[0]);
  return (
    <section className="card" aria-labelledby="pipeline-heading">
      <h2 id="pipeline-heading">What a frame costs</h2>
      <p>Choose a CSS property to see which steps the browser usually repeats when it changes.</p>
      <div className="chips" role="group" aria-label="Property">
        {CHANGES.map((change) => (
          <button key={change.name} type="button" className="chip" aria-pressed={chosen === change} onClick={() => setChosen(change)}>
            <code>{change.name}</code>
          </button>
        ))}
      </div>
      <ol className="pipeline">
        {STAGES.map(({ name, does }) => {
          const skipped = chosen.skips.includes(name);
          return (
            <li key={name} data-skipped={skipped || undefined}>
              <strong>{name}</strong>
              <span>{skipped ? "Skipped" : does}</span>
            </li>
          );
        })}
      </ol>
      <p role="status">{chosen.advice}</p>
    </section>
  );
}
