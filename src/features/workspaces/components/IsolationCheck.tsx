"use client";

import { useState } from "react";

type Result = { name: string; status: number; text: string };

/** Asks the API for every tenant's records, to show that the server decides who sees what. */
export default function IsolationCheck({ tenants }: { tenants: { id: string; name: string }[] }) {
  const [results, setResults] = useState<Result[] | null>(null);
  const [busy, setBusy] = useState(false);

  async function check() {
    setBusy(true);
    setResults(
      await Promise.all(
        tenants.map(async ({ id, name }) => {
          try {
            const response = await fetch(`/api/workspaces/${id}/records`);
            const body = await response.json();
            return { name, status: response.status, text: response.ok ? `${body.records.length} records returned` : body.error };
          } catch {
            return { name, status: 0, text: "The request didn't get through. Check your connection." };
          }
        }),
      ),
    );
    setBusy(false);
  }

  return (
    <section className="card" aria-labelledby="isolation-heading">
      <h2 id="isolation-heading">Try to read another workspace</h2>
      <p>This asks the API for the records of every workspace, as the person you are using now.</p>
      <div>
        <button type="button" className="button" onClick={check} disabled={busy}>
          {busy ? "Asking…" : "Ask the API"}
        </button>
      </div>
      <ul className="isolation-results" aria-live="polite">
        {results?.map(({ name, status, text }) => (
          <li key={name}>
            <strong>{name}</strong>
            <code>{status || "Failed"}</code>
            <span>{text}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
