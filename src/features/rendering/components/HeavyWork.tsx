"use client";

import { useEffect, useRef, useState } from "react";
import { countInTurns, countPrimes, frameReport, LIMIT, stopwatch } from "../lib/work";
import Results, { type Result } from "./Results";

const WAYS = [
  { key: "block", name: "All at once" },
  { key: "turns", name: "In short turns" },
  { key: "worker", name: "In a Web Worker" },
];

function countInWorker() {
  const worker = new Worker(new URL("../lib/primes.worker.ts", import.meta.url));
  return new Promise<number>((resolve, reject) => {
    worker.onmessage = (event: MessageEvent<number>) => resolve(event.data);
    worker.onerror = () => reject(new Error("The worker couldn't start."));
    worker.postMessage(null);
  }).finally(() => worker.terminate());
}

const nextFrame = () => new Promise<number>((resolve) => requestAnimationFrame(resolve));

export default function HeavyWork() {
  const [running, setRunning] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const [results, setResults] = useState<Record<string, Result>>({});
  const scriptDot = useRef<HTMLSpanElement>(null);

  // This dot is moved by JavaScript, so it stops whenever the main thread is busy.
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = requestAnimationFrame(function move(time) {
      const place = (1 - Math.cos((time / 1000) * Math.PI)) / 2;
      if (scriptDot.current) scriptDot.current.style.transform = `translateX(${place * 200}px)`;
      frame = requestAnimationFrame(move);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  async function run(key: string) {
    setRunning(key);
    setFailed(false);
    // Let the button change before the work starts.
    await nextFrame();
    const times = [await nextFrame()];
    let watching = true;
    const watch = (time: number) => {
      times.push(time);
      if (watching) requestAnimationFrame(watch);
    };
    requestAnimationFrame(watch);

    const elapsed = stopwatch();
    try {
      if (key === "block") countPrimes(0, LIMIT);
      else if (key === "turns") await countInTurns(LIMIT);
      else await countInWorker();
      const took = elapsed();
      await nextFrame();
      await nextFrame();
      const { longest, missed } = frameReport(times);
      setResults((all) => ({ ...all, [key]: { value: longest, detail: `${missed} missed frames, ${(took / 1000).toFixed(1)} s in total` } }));
    } catch {
      setFailed(true);
    }
    watching = false;
    setRunning(null);
  }

  return (
    <section className="card" aria-labelledby="work-heading">
      <h2 id="work-heading">Heavy work and the main thread</h2>
      <p>
        JavaScript, clicks and layout share one thread. Run the same sum three ways and watch the dots. The browser can move the
        first dot without that thread, so it keeps going. The second is moved by JavaScript.
      </p>
      <div className="lab-dots" aria-hidden="true">
        <span>CSS transform</span>
        <div>
          <span className="lab-dot lab-dot-css" />
        </div>
        <span>JavaScript</span>
        <div>
          <span className="lab-dot" ref={scriptDot} />
        </div>
      </div>
      <div className="actions">
        {WAYS.map(({ key, name }) => (
          <button key={key} type="button" className="button" disabled={running !== null} onClick={() => run(key)}>
            {running === key ? "Running…" : name}
          </button>
        ))}
      </div>
      {failed && (
        <p className="error" role="alert">
          That didn&apos;t run. This browser may not allow Web Workers here.
        </p>
      )}
      <Results label="Longest freeze" unit="ms" ways={WAYS} results={results} />
    </section>
  );
}
