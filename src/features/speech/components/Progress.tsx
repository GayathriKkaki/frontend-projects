"use client";

import { useEffect, useState } from "react";
import { CartesianGrid, Line, LineChart, ReferenceArea, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatDuration, PACE_RANGE } from "../lib/analyse";
import { scoreTalk } from "../lib/score";
import { findTopic } from "../lib/topics";
import { useAppDispatch, useAppSelector } from "../store";
import { attemptsCleared, attemptsLoaded, type Attempt } from "../store/attemptsSlice";
import ScoreReport from "./ScoreReport";

const dateFormat = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
const fillerRate = ({ fillerCount, words }: Attempt) => Math.round((fillerCount / words) * 1000) / 10;

/** Talks saved before scores were added have no transcript to score. */
const toTalk = ({ transcript, seconds, voice }: Attempt) => (transcript ? { transcript, seconds, voice: voice ?? null } : null);
const getScore = (attempt: Attempt) => {
  const talk = toTalk(attempt);
  return (talk && scoreTalk(talk)?.overall) ?? null;
};

type Row = { number: number; date: string; wpm: number; fillers: number; score: number | null };

function ProgressChart({ rows, dataKey, title, note, step, band }: {
  rows: Row[];
  dataKey: "wpm" | "fillers" | "score";
  title: string;
  note: string;
  /** The axis ends on a multiple of this, so its labels stay evenly spaced. */
  step: number;
  band?: readonly [number, number];
}) {
  const tick = { fill: "var(--muted)", fontSize: 13 };
  return (
    <figure className="card">
      <h3>{title}</h3>
      <p className="note">{note}</p>
      <div className="progress-chart">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={rows} margin={{ top: 8, right: 12, bottom: 0, left: 0 }} accessibilityLayer>
            <CartesianGrid vertical={false} stroke="var(--grid)" />
            {band && <ReferenceArea y1={band[0]} y2={band[1]} fill="var(--accent)" fillOpacity={0.12} />}
            <XAxis dataKey="number" tickLine={false} axisLine={{ stroke: "var(--axis)" }} tick={tick} minTickGap={24} />
            <YAxis
              width={40}
              tickLine={false}
              axisLine={false}
              tick={tick}
              domain={[0, (max: number) => Math.max(1, Math.ceil(max / step)) * step]}
              tickCount={5}
            />
            <Tooltip
              cursor={{ stroke: "var(--axis)" }}
              content={({ active, payload }) => {
                const row = payload?.[0]?.payload as Row | undefined;
                if (!active || !row) return null;
                return (
                  <div className="tooltip">
                    <strong>{row[dataKey]}</strong>
                    <div>
                      Talk {row.number}, {row.date}
                    </div>
                  </div>
                );
              }}
            />
            <Line
              dataKey={dataKey}
              stroke="var(--accent)"
              strokeWidth={2}
              dot={{ r: 4, fill: "var(--accent)", stroke: "var(--surface)", strokeWidth: 2 }}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </figure>
  );
}

export default function Progress() {
  const dispatch = useAppDispatch();
  const attempts = useAppSelector((state) => state.attempts);
  const [openAt, setOpenAt] = useState<number | null>(null);
  const [samples, setSamples] = useState<"idle" | "loading" | "failed">("idle");
  const opened = attempts.find(({ at }) => at === openAt);
  const openedTalk = opened && toTalk(opened);

  useEffect(() => {
    if (openAt !== null) document.getElementById("saved-heading")?.focus();
  }, [openAt]);

  async function loadSamples() {
    setSamples("loading");
    try {
      const response = await fetch("/api/speech/sample-talks");
      if (!response.ok) throw new Error(`Sample talks: ${response.status}`);
      dispatch(attemptsLoaded(await response.json()));
      setSamples("idle");
    } catch {
      setSamples("failed");
    }
  }

  const rows = attempts.map((attempt, index) => ({
    number: index + 1,
    date: dateFormat.format(attempt.at),
    wpm: attempt.wpm,
    fillers: fillerRate(attempt),
    score: getScore(attempt),
  }));

  return (
    <section aria-labelledby="progress-heading">
      <h2 id="progress-heading">Your progress</h2>
      {attempts.length === 0 ? (
        <div className="actions">
          <p className="note">Submit a talk and it will appear here.</p>
          <button type="button" className="button" disabled={samples === "loading"} onClick={() => void loadSamples()}>
            {samples === "loading" ? "Loading…" : "Fill with sample talks"}
          </button>
          {samples === "failed" && (
            <p className="error" role="alert">
              The sample talks didn&apos;t load. Try again.
            </p>
          )}
        </div>
      ) : (
        <>
          <div className="progress-grid">
            {rows.some(({ score }) => score !== null) && (
              <ProgressChart rows={rows} dataKey="score" title="Overall score" note="By talk, out of 100." step={100} />
            )}
            <ProgressChart
              rows={rows}
              dataKey="wpm"
              title="Words per minute"
              note={`By talk. The shaded band is ${PACE_RANGE.join("–")}.`}
              step={200}
              band={PACE_RANGE}
            />
            <ProgressChart
              rows={rows}
              dataKey="fillers"
              title="Filler words per 100 words"
              note="By talk. Lower is better."
              step={4}
            />
          </div>
          <div className="card">
            <div className="table-scroll" tabIndex={0} role="region" aria-label="Saved talks">
              <table>
                <thead>
                  <tr>
                    <th scope="col">Date</th>
                    <th scope="col">Topic</th>
                    <th scope="col" className="number">Score</th>
                    <th scope="col" className="number">Length</th>
                    <th scope="col" className="number">Words per minute</th>
                    <th scope="col" className="number">Filler words</th>
                    <th scope="col">Details</th>
                  </tr>
                </thead>
                <tbody>
                  {attempts.toReversed().map((attempt) => (
                    <tr key={attempt.at}>
                      <th scope="row">{dateFormat.format(attempt.at)}</th>
                      <td>{findTopic(attempt.topicId).title}</td>
                      <td className="number">{getScore(attempt) ?? "–"}</td>
                      <td className="number">{formatDuration(attempt.seconds)}</td>
                      <td className="number">{attempt.wpm}</td>
                      <td className="number">{attempt.fillerCount}</td>
                      <td>
                        {attempt.transcript ? (
                          <button type="button" className="button" onClick={() => setOpenAt(attempt.at)}>
                            View<span className="visually-hidden"> transcript and scores from {dateFormat.format(attempt.at)}</span>
                          </button>
                        ) : (
                          "–"
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          {opened && openedTalk && (
            <>
              <div className="report-heading">
                <h3 id="saved-heading" tabIndex={-1}>
                  {findTopic(opened.topicId).title}, {dateFormat.format(opened.at)}
                </h3>
                <button type="button" className="button" onClick={() => setOpenAt(null)}>
                  Close
                </button>
              </div>
              <ScoreReport talk={openedTalk} />
            </>
          )}
          <div className="actions">
            <button
              type="button"
              className="button"
              onClick={() => {
                if (window.confirm("Delete all your saved talks? This can't be undone.")) dispatch(attemptsCleared());
              }}
            >
              Delete all talks
            </button>
          </div>
        </>
      )}
    </section>
  );
}
