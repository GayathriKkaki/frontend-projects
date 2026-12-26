"use client";

import { useEffect } from "react";

/** Shown when a page fails in a way its own code didn't handle. */
export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => console.error(error), [error]);

  return (
    <main>
      <div className="card message" role="alert">
        <h1>Something went wrong</h1>
        <p>This page couldn&apos;t be shown.</p>
        <button type="button" className="button" onClick={retry}>
          Try again
        </button>
      </div>
    </main>
  );
}
