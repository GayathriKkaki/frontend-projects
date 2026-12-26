"use server";

import { redirect } from "next/navigation";
import { getTask, removeTask, saveTask } from "./lib/store";
import { EMPTY_TASK, isStatus, parseTaskForm, type FieldErrors, type TaskValues } from "./lib/tasks";

export type FormState = {
  values: TaskValues;
  errors: FieldErrors;
  message?: string;
  /** Changes after every submit, so the form can start afresh. */
  attempt: number;
};

const FULL = "There's no room for more tasks in this demo. Delete one or shorten some notes.";

export async function createTask(previous: FormState, form: FormData): Promise<FormState> {
  const { values, errors } = parseTaskForm(form);
  const attempt = previous.attempt + 1;
  if (Object.keys(errors).length > 0) return { values, errors, attempt };
  if (!(await saveTask({ id: crypto.randomUUID(), ...values }))) return { values, errors, message: FULL, attempt };
  return { values: EMPTY_TASK, errors: {}, message: `Added “${values.title}”.`, attempt };
}

export async function updateTask(id: string, previous: FormState, form: FormData): Promise<FormState> {
  const { values, errors } = parseTaskForm(form);
  const attempt = previous.attempt + 1;
  if (Object.keys(errors).length > 0) return { values, errors, attempt };
  if (!(await getTask(id))) return { values, errors, message: "This task was deleted.", attempt };
  if (!(await saveTask({ id, ...values }))) return { values, errors, message: FULL, attempt };
  redirect("/tasks");
}

export async function changeStatus(id: string, status: string) {
  const task = await getTask(id);
  if (task && isStatus(status)) await saveTask({ ...task, status });
}

export async function deleteTask(id: string) {
  await removeTask(id);
  redirect("/tasks");
}

export async function addSampleTasks() {
  const samples: TaskValues[] = [
    { title: "Plan the home page", notes: "Agree the sections with the designer first.", status: "done", due: "" },
    { title: "Build the search box", notes: "", status: "doing", due: "" },
    { title: "Test with a screen reader", notes: "Check the menus and the forms.", status: "todo", due: "" },
  ];
  for (const sample of samples) await saveTask({ id: crypto.randomUUID(), ...sample });
}
