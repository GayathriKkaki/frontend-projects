import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteTask, updateTask } from "@/features/tasks/actions";
import TaskForm from "@/features/tasks/components/TaskForm";
import { getTask } from "@/features/tasks/lib/store";

export default async function TaskPage({ params }: PageProps<"/tasks/[id]">) {
  const { id } = await params;
  const task = await getTask(id);
  if (!task) notFound();

  return (
    <section className="narrow" aria-labelledby="edit-heading">
      <p>
        <Link href="/tasks">Back to all tasks</Link>
      </p>
      <h2 id="edit-heading">Edit task</h2>
      <TaskForm action={updateTask.bind(null, id)} initial={task} submitLabel="Save changes" />
      <form action={deleteTask.bind(null, id)}>
        <button type="submit" className="button">
          Delete task
        </button>
      </form>
    </section>
  );
}
