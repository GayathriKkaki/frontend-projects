"use client";

import { useEffect, useRef, useState } from "react";
import { useCamera } from "../hooks/useCamera";
import { useLiveTranscript } from "../hooks/useLiveTranscript";
import { MAX_SECONDS, useRecorder } from "../hooks/useRecorder";
import { analyse, formatDuration, MIN_WORDS } from "../lib/analyse";
import { findTopic, SAMPLE, TOPICS } from "../lib/topics";
import { useAppDispatch } from "../store";
import { attemptSaved } from "../store/attemptsSlice";
import type { Voice } from "../lib/voice";
import ScoreReport from "./ScoreReport";

/** A finished talk. The sample has no audio. */
type Take = { at: number; url: string | null; hasVideo: boolean; seconds: number; topicId: string; voice: Voice | null };

/** Mirrored, as people expect from a mirror. The recording itself isn't. */
function CameraPreview({ stream, recording }: { stream: MediaStream; recording: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.srcObject = stream;
  }, [stream]);
  return (
    <div className="camera">
      <video ref={ref} autoPlay muted playsInline aria-label="Your camera" />
      {recording && <span className="camera-badge">Recording</span>}
    </div>
  );
}

export default function Practice() {
  const dispatch = useAppDispatch();
  const [topicId, setTopicId] = useState(TOPICS[0].id);
  const [liveText, setLiveText] = useState(true);
  const [take, setTake] = useState<Take | null>(null);
  const [transcript, setTranscript] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const camera = useCamera();

  const live = useLiveTranscript((text) => setTranscript((before) => (before ? `${before} ${text}` : text)));
  const { meterRef, ...recorder } = useRecorder({
    onStart: () => {
      replaceTake(null);
      if (liveText) live.start();
    },
    onStop: (recording) => {
      live.stop();
      setTake({ ...recording, at: Date.now(), topicId });
    },
  });

  // Moves screen readers and keyboards on to the result.
  useEffect(() => {
    if (take) document.getElementById("result-heading")?.focus();
  }, [take, submitted]);

  function replaceTake(next: Take | null, text = "") {
    if (take?.url) URL.revokeObjectURL(take.url);
    setTake(next);
    setTranscript(text);
    setSubmitted(false);
  }

  const busy = recorder.status !== "idle";
  const recording = recorder.status === "recording";
  const feedback = take && analyse(transcript, take.seconds);

  function submit() {
    if (!take || !feedback) return;
    live.cancel();
    setSubmitted(true);
    // The sample isn't the reader's own talk, so it stays out of their progress.
    if (!take.url) return;
    const { at, topicId, seconds, voice } = take;
    const { words, wpm, fillerCount } = feedback;
    dispatch(attemptSaved({ at, topicId, seconds, words, wpm, fillerCount, transcript, voice }));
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

        <label className="checkbox">
          <input
            type="checkbox"
            checked={camera.stream !== null}
            disabled={busy || camera.starting}
            onChange={(event) => (event.target.checked ? void camera.turnOn() : camera.turnOff())}
          />
          <span>
            Record video too
            <br />
            <span className="note">{camera.starting ? "Waiting for the camera…" : "Turns on your camera. The video never leaves this tab."}</span>
          </span>
        </label>
        {camera.stream && <CameraPreview stream={camera.stream} recording={recording} />}
        {camera.error && (
          <p className="error" role="alert">
            {camera.error}
          </p>
        )}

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
                Uses your browser&apos;s speech service, which may send your voice to its maker, such as Google. Turn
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
            <button type="button" className="button button-primary" disabled={busy} onClick={() => void recorder.start(camera.stream)}>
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
                const { seconds, voice, transcript } = SAMPLE;
                replaceTake({ at: 0, url: null, hasVideo: false, seconds, voice, topicId: "introduce" }, transcript);
                setSubmitted(true);
              }}
            >
              Try a sample
            </button>
          )}
        </div>
        {recording && liveText && live.supported && !live.failed && (
          <p className="transcript">{transcript || <span className="note">Your words appear here as you speak.</span>}</p>
        )}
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
          {take.url && (
            <div className="card practice-card">
              {take.hasVideo ? (
                <video className="playback" controls playsInline src={take.url} aria-label="Your recording" />
              ) : (
                <audio controls src={take.url} aria-label="Your recording" />
              )}
            </div>
          )}

          {submitted ? (
            <>
              <p className="note">
                {take.url
                  ? "Submitted, and saved to your progress below."
                  : "This sample has no sound, so its volume, pause and pitch figures are made up."}
              </p>
              <ScoreReport talk={{ transcript, seconds: take.seconds, voice: take.voice }} />
              <div className="actions">
                <button type="button" className="button" onClick={() => setSubmitted(false)}>
                  Correct the transcript
                </button>
              </div>
            </>
          ) : (
            <div className="card practice-card">
              <label className="field">
                What was said
                <textarea value={transcript} onChange={(event) => setTranscript(event.target.value)} />
              </label>
              <p className="note">
                Check the words before you submit. Speech services often leave out sounds like &ldquo;um&rdquo;, so add
                them if you hear them.
              </p>
              <div className="actions">
                <button type="button" className="button button-primary" disabled={!feedback} onClick={submit}>
                  Submit for scoring
                </button>
                {!feedback && <p>Add at least {MIN_WORDS} words above to get your scores.</p>}
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}
