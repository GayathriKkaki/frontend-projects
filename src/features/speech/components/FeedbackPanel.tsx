import { PACE_RANGE, type Feedback, type Pace } from "../lib/analyse";

const range = PACE_RANGE.join("–");
const PACE_NOTES: Record<Pace, string> = {
  slow: `Slower than the usual ${range}. Try shorter pauses.`,
  good: `Within the usual ${range} for a clear talk.`,
  fast: `Faster than the usual ${range}. Try pausing between ideas.`,
};

export default function FeedbackPanel({ feedback }: { feedback: Feedback }) {
  const { words, wpm, pace, fillers, fillerCount } = feedback;
  return (
    <dl className="summary">
      <div className="card">
        <dt>Words per minute</dt>
        <dd className="summary-value">{wpm}</dd>
        <dd className="note">{PACE_NOTES[pace]}</dd>
      </div>
      <div className="card">
        <dt>Filler words</dt>
        <dd className="summary-value">{fillerCount}</dd>
        <dd className="note">
          {fillerCount === 0 ? "None found." : fillers.map(({ word, count }) => `${word} (${count})`).join(", ")}
        </dd>
      </div>
      <div className="card">
        <dt>Words spoken</dt>
        <dd className="summary-value">{words}</dd>
      </div>
    </dl>
  );
}
