"use client";

import { useOptimistic, useTransition } from "react";
import { changeStatus } from "../actions";
import { STATUS_KEYS, STATUSES, type Status, type Task } from "../lib/tasks";

/** Shows the new status straight away, while the server saves it. */
export default function StatusSelect({ task }: { task: Task }) {
  const [status, setStatus] = useOptimistic(task.status);
  const [pending, startTransition] = useTransition();

  return (
    <select
      aria-label={`Status of ${task.title}`}
      value={status}
      aria-busy={pending}
      onChange={(event) => {
        const next = event.target.value as Status;
        startTransition(async () => {
          setStatus(next);
          await changeStatus(task.id, next);
        });
      }}
    >
      {STATUS_KEYS.map((key) => (
        <option key={key} value={key}>
          {STATUSES[key]}
        </option>
      ))}
    </select>
  );
}
