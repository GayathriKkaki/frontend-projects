"use client";

import { useEffect } from "react";

export default function TasksError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => console.error(error), [error]);

  return (
    <div className="card message" role="alert">
      <p>Your tasks couldn&apos;t be loaded or saved.</p>
      <button type="button" className="button" onClick={retry}>
        Try again
      </button>
    </div>
  );
}
