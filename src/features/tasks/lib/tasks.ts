export const STATUSES = { todo: "To do", doing: "In progress", done: "Done" } as const;
export type Status = keyof typeof STATUSES;
export const STATUS_KEYS = Object.keys(STATUSES) as Status[];
export const isStatus = (value: unknown): value is Status => STATUS_KEYS.includes(value as Status);

export type Task = {
  id: string;
  title: string;
  notes: string;
  status: Status;
  /** Written as 2026-01-31, or empty when there is no due date. */
  due: string;
};
export type TaskValues = Omit<Task, "id">;

export const MAX_TITLE = 80;
export const MAX_NOTES = 300;

export type FieldErrors = Partial<Record<keyof TaskValues, string>>;

export const EMPTY_TASK: TaskValues = { title: "", notes: "", status: "todo", due: "" };

function isDate(text: string) {
  const date = new Date(`${text}T00:00Z`);
  return /^\d{4}-\d\d-\d\d$/.test(text) && !Number.isNaN(date.getTime()) && date.toISOString().startsWith(text);
}

/** Checks a submitted form. The values come back either way, so a form with mistakes keeps what was typed. */
export function parseTaskForm(form: FormData): { values: TaskValues; errors: FieldErrors } {
  const text = (name: string) => {
    const value = form.get(name);
    return typeof value === "string" ? value.trim() : "";
  };
  const errors: FieldErrors = {};

  const title = text("title");
  if (!title) errors.title = "Enter a title.";
  else if (title.length > MAX_TITLE) errors.title = `Use ${MAX_TITLE} characters or fewer.`;

  const notes = text("notes");
  if (notes.length > MAX_NOTES) errors.notes = `Use ${MAX_NOTES} characters or fewer.`;

  const due = text("due");
  if (due && !isDate(due)) errors.due = "Enter a real date.";

  const status = text("status");
  if (!isStatus(status)) errors.status = "Choose a status.";

  return { values: { title, notes, due, status: isStatus(status) ? status : "todo" }, errors };
}

/** Soonest due date first, then tasks without one. */
export function sortTasks(tasks: Task[]) {
  return tasks.toSorted((a, b) => (a.due || "9999").localeCompare(b.due || "9999") || a.title.localeCompare(b.title));
}
