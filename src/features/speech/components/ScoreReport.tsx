import type { CSSProperties } from "react";
import { markFillers } from "../lib/analyse";
import { scoreTalk, type Talk } from "../lib/score";

/** The scores and transcript of one talk. */
export default function ScoreReport({ talk }: { talk: Talk }) {
  const report = scoreTalk(talk);
  if (!report) return null;
  return (
    <div className="report">
      <div className="card report-overall">
        <div className="score-ring" style={{ "--score": report.overall } as CSSProperties}>
          <strong>{report.overall}</strong>
        </div>
        <div>
          <h4>Overall score</h4>
          <p>Out of 100. The average of your verbal, vocal and transcript scores.</p>
          <p className="note">Worked out with fixed rules, so use it as a guide for practice. It doesn&apos;t judge your ideas or your video.</p>
        </div>
      </div>

      <div className="report-grid">
        {report.categories.map(({ title, about, score, checks }) => (
          <section key={title} className="card" aria-label={`${title} score`}>
            <div className="report-heading">
              <h4>{title}</h4>
              <strong>{score}/100</strong>
            </div>
            <p className="note">{about}</p>
            <ul className="report-checks">
              {checks.map((check) => (
                <li key={check.label}>
                  <div className="report-heading">
                    <span>{check.label}</span>
                    <span>{check.value}</span>
                  </div>
                  <div className="score-bar" aria-hidden="true">
                    <div style={{ width: `${check.score}%` }} />
                  </div>
                  <p className="note">{check.tip}</p>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <div className="card">
        <h4>What you said</h4>
        <p className="note">Filler words are highlighted.</p>
        <p className="transcript">
          {markFillers(talk.transcript).map(({ text, filler }, i) => (filler ? <mark key={i}>{text}</mark> : text))}
        </p>
      </div>
    </div>
  );
}
