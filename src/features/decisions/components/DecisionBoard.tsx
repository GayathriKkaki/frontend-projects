"use client";

import { useState } from "react";
import { useStored } from "@/components/useStored";
import { decisions, defaultWeights, isTie, MAX_WEIGHT, parseWeights, rank, smallestFlip, toRecord } from "../lib/decisions";

const lowerFirst = (text: string) => text[0].toLowerCase() + text.slice(1);

export default function DecisionBoard() {
  const [openId, setOpenId] = useState(decisions[0].id);
  const [saved, setSaved] = useStored("decision-weights", parseWeights);
  const [copied, setCopied] = useState<"yes" | "failed" | null>(null);
  const decision = decisions.find(({ id }) => id === openId)!;
  const weights = saved[openId] ?? defaultWeights(decision);
  const ranking = rank(decision, weights);
  const flip = smallestFlip(decision, weights);
  const nothingMatters = weights.every((weight) => weight === 0);

  function setWeights(next: number[]) {
    setSaved((all) => ({ ...all, [openId]: next }));
    setCopied(null);
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(toRecord(decision, weights, new Date().toISOString().slice(0, 10)));
      setCopied("yes");
    } catch {
      setCopied("failed");
    }
  }

  return (
    <>
      <div className="chips" role="group" aria-label="Decision">
        {decisions.map(({ id, title }) => (
          <button
            key={id}
            type="button"
            className="chip"
            aria-pressed={id === openId}
            onClick={() => {
              setOpenId(id);
              setCopied(null);
            }}
          >
            {title}
          </button>
        ))}
      </div>

      <section aria-labelledby="decision-heading">
        <h2 id="decision-heading">{decision.question}</h2>
        <div className="decision-grid">
          <section className="card" aria-labelledby="weights-heading">
            <div className="report-heading">
              <h3 id="weights-heading">What matters to you?</h3>
              <button type="button" className="link-button" onClick={() => setWeights(defaultWeights(decision))}>
                Reset
              </button>
            </div>
            {decision.criteria.map((criterion, i) => (
              <label key={criterion} className="weight">
                <span>{criterion}</span>
                <output>{weights[i] === 0 ? "Ignore" : `${weights[i]} of ${MAX_WEIGHT}`}</output>
                <input
                  type="range"
                  min={0}
                  max={MAX_WEIGHT}
                  value={weights[i]}
                  onChange={(event) => setWeights(weights.map((weight, j) => (j === i ? Number(event.target.value) : weight)))}
                />
              </label>
            ))}
          </section>

          <section className="card" aria-labelledby="ranking-heading">
            <h3 id="ranking-heading">Best fit</h3>
            <ol className="ranking">
              {ranking.map(({ option, score }) => (
                <li key={option.name}>
                  <div className="report-heading">
                    <strong>{option.name}</strong>
                    <span>{Math.round(score)} of 100</span>
                  </div>
                  <div className="score-bar">
                    <div style={{ width: `${score}%` }} />
                  </div>
                  <p>Suits: {lowerFirst(option.suits)}.</p>
                  <p className="note">Cost: {lowerFirst(option.cost)}.</p>
                </li>
              ))}
            </ol>
            <p role="status">
              {nothingMatters
                ? "Raise at least one slider to compare the options."
                : isTie(ranking)
                  ? "The top two are level, so talk about what matters most."
                  : flip
                    ? `Close call: moving "${flip.criterion}" from ${flip.from} to ${flip.to} would put ${flip.winner} first.`
                    : "No single slider changes this result."}
            </p>
          </section>
        </div>

        <details>
          <summary>See the scores</summary>
          <div className="table-scroll" tabIndex={0} role="region" aria-label="Scores">
            <table>
              <thead>
                <tr>
                  <th scope="col">Out of 5</th>
                  {decision.options.map(({ name }) => (
                    <th key={name} scope="col">
                      {name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {decision.criteria.map((criterion, i) => (
                  <tr key={criterion}>
                    <th scope="row">{criterion}</th>
                    {decision.options.map(({ name, scores }) => (
                      <td key={name}>{scores[i]}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>

        <p className="card">
          <strong>On this site:</strong> {decision.usedHere}
        </p>
        <div className="actions">
          <button type="button" className="button" onClick={copy} disabled={nothingMatters}>
            Copy decision record
          </button>
          <p className="note" role="status">
            {copied === "yes" && "Copied as Markdown."}
            {copied === "failed" && "The browser blocked copying."}
          </p>
        </div>
      </section>
    </>
  );
}
