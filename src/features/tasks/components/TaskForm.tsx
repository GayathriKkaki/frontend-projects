"use client";

import { useActionState, type ReactNode } from "react";
import type { FormState } from "../actions";
import { EMPTY_TASK, MAX_NOTES, MAX_TITLE, STATUS_KEYS, STATUSES, type TaskValues } from "../lib/tasks";

type Props = {
  action: (state: FormState, form: FormData) => Promise<FormState>;
  initial?: TaskValues;
  submitLabel: string;
};

/** Used to add and to edit. It also works before the page's JavaScript has loaded. */
export default function TaskForm({ action, initial = EMPTY_TASK, submitLabel }: Props) {
  const [state, submit, pending] = useActionState(action, { values: initial, errors: {}, attempt: 0 });
  const { values, errors } = state;

  return (
    // The key resets the fields to the values the server sent back.
    <form key={state.attempt} action={submit} className="card task-form" noValidate>
      <Field name="title" label="Title" error={errors.title}>
        {(props) => <input {...props} defaultValue={values.title} maxLength={MAX_TITLE} autoComplete="off" />}
      </Field>
      <Field name="notes" label="Notes (optional)" error={errors.notes}>
        {(props) => <textarea {...props} defaultValue={values.notes} maxLength={MAX_NOTES} rows={3} />}
      </Field>
      <div className="task-form-row">
        <Field name="due" label="Due date (optional)" error={errors.due}>
          {(props) => <input {...props} type="date" defaultValue={values.due} />}
        </Field>
        <Field name="status" label="Status" error={errors.status}>
          {(props) => (
            <select {...props} defaultValue={values.status}>
              {STATUS_KEYS.map((status) => (
                <option key={status} value={status}>
                  {STATUSES[status]}
                </option>
              ))}
            </select>
          )}
        </Field>
      </div>
      <div className="actions">
        <button type="submit" className="button button-primary" disabled={pending}>
          {pending ? "Saving…" : submitLabel}
        </button>
        <p role="status">{state.message}</p>
      </div>
    </form>
  );
}

type ControlProps = { id: string; name: string; "aria-invalid": boolean; "aria-describedby"?: string };

/** Links a label and an error message to whichever control it is given. */
function Field({ name, label, error, children }: {
  name: string;
  label: string;
  error?: string;
  children: (props: ControlProps) => ReactNode;
}) {
  const errorId = `${name}-error`;
  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      {children({ id: name, name, "aria-invalid": Boolean(error), "aria-describedby": error ? errorId : undefined })}
      {error && (
        <p id={errorId} className="error">
          {error}
        </p>
      )}
    </div>
  );
}
