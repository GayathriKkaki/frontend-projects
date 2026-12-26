"use client";

import { useEffect, useState } from "react";
import { useLiveTranscript } from "../hooks/useLiveTranscript";
import { MAX_SECONDS, useRecorder } from "../hooks/useRecorder";
import { analyse, formatDuration, MIN_WORDS } from "../lib/analyse";
import { findTopic, SAMPLE, TOPICS } from "../lib/topics";
import { useAppDispatch } from "../store";
import { attemptSaved } from "../store/attemptsSlice";
import FeedbackPanel from "./FeedbackPanel";

/** A finished talk. The sample has no audio. */
type Take = { url: string | null; seconds: number; topicId: string };

export default function Practice() {
  const dispatch = useAppDispatch();
  const [topicId, setTopicId] = useState(TOPICS[0].id);
  const [liveText, setLiveText] = useState(false);
  const [take, setTake] = useState<Take | null>(null);
  const [transcript, setTranscript] = useState("");
  const [saved, setSaved] = useState(false);

  const live = useLiveTranscript((text) => setTranscript((before) => (before ? `${before} ${text}` : text)));
  const { meterRef, ...recorder } = useRecorder({
    onStart: () => {
      replaceTake(null);
      if (liveText) live.start();
    },
    onStop: ({ url, seconds }) => {
      live.stop();
      setTake({ url, seconds, topicId });
    },
  });

  // Moves screen readers and keyboards on to the result.
  useEffect(() => {
    if (take) document.getElementById("result-heading")?.focus();
  }, [take]);

  function replaceTake(next: Take | null, text = "") {
    if (take?.url) URL.revokeObjectURL(take.url);
    setTake(next);
    setTranscript(text);
    setSaved(false);
  }

  const busy = recorder.status !== "idle";
  const recording = recorder.status === "recording";
  const feedback = take && analyse(transcript, take.seconds);

  function save() {
    if (!take || !feedback) return;
    const { words, wpm, fillerCount } = feedback;
    dispatch(attemptSaved({ at: Date.now(), topicId: take.topicId, seconds: take.seconds, words, wpm, fillerCount }));
    setSaved(true);
  }

  return (
    <section aria-labelledby="practice-heading">
      <h2 id="practice-heading">Practise a talk</h2>

      <div className="card practice-card">
        <label className="field">
          Topic
          <select value={topicId} disabled={busy} onChange={(event) => setTopicId(event.target.value)}>
            {TOPICS.map(({ id, title }) => (
              <option key={id} value={id}>
                {title}
              </option>
            ))}
          </select>
        </label>
        <p>{findTopic(topicId).prompt}</p>

        {live.supported && (
          <label className="checkbox">
            <input
              type="checkbox"
              checked={liveText}
              disabled={busy}
              onChange={(event) => setLiveText(event.target.checked)}
            />
            <span>
              Write down what I say
              <br />
              <span className="note">
                Uses your browser&apos;s speech service, which may send your voice to its maker, such as Google. Leave
                this off to type the words yourself.
              </span>
            </span>
          </label>
        )}

        <div className="actions">
          {recording ? (
            <button type="button" className="button button-primary" onClick={recorder.stop}>
              Stop recording
            </button>
          ) : (
            <button type="button" className="button button-primary" disabled={busy} onClick={recorder.start}>
              {busy ? "Waiting for microphone…" : take?.url ? "Record again" : "Start recording"}
            </button>
          )}
          {recording ? (
            <>
              <span className="timer">
                {formatDuration(recorder.seconds)} / {formatDuration(MAX_SECONDS)}
              </span>
              <div className="meter" aria-hidden="true">
                <div ref={meterRef} className="meter-level" />
              </div>
            </>
          ) : (
            <button
              type="button"
              className="button"
              disabled={busy}
              onClick={() => {
                live.cancel();
                replaceTake({ url: null, seconds: SAMPLE.seconds, topicId: "introduce" }, SAMPLE.transcript);
              }}
            >
              Try a sample
            </button>
          )}
        </div>
        <p className="visually-hidden" role="status">
          {recording ? "Recording" : ""}
        </p>
        {recorder.error && (
          <p className="error" role="alert">
            {recorder.error}
          </p>
        )}
        {live.failed && (
          <p className="error" role="alert">
            Your browser couldn&apos;t write down your words. You can type them after recording.
          </p>
        )}
      </div>

      {take && (
        <>
          <h3 id="result-heading" tabIndex={-1}>
            {take.url ? "Your talk" : "Sample talk"} ({formatDuration(take.seconds)})
          </h3>
          <div className="card practice-card">
            {take.url && <audio controls src={take.url} aria-label="Your recording" />}
            <label className="field">
              What was said
              <textarea value={transcript} onChange={(event) => setTranscript(event.target.value)} />
            </label>
            <p className="note">
              Correct any mistakes here and the feedback updates. Speech services often leave out sounds like
              &ldquo;um&rdquo;, so add them if you hear them.
            </p>
          </div>

          {feedback ? (
            <>
              <FeedbackPanel feedback={feedback} />
              {take.url && (
                <div className="actions">
                  <button type="button" className="button" disabled={saved} onClick={save}>
                    {saved ? "Saved" : "Save to progress"}
                  </button>
                </div>
              )}
            </>
          ) : (
            <p>Add at least {MIN_WORDS} words above to see your feedback.</p>
          )}
        </>
      )}
    </section>
  );
}
