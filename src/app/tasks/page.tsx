import Link from "next/link";
import { addSampleTasks, createTask } from "@/features/tasks/actions";
import StatusSelect from "@/features/tasks/components/StatusSelect";
import TaskForm from "@/features/tasks/components/TaskForm";
import { listTasks } from "@/features/tasks/lib/store";
import { isStatus, sortTasks, STATUS_KEYS, STATUSES } from "@/features/tasks/lib/tasks";

const dateFormat = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "UTC" });

export default async function TasksPage({ searchParams }: PageProps<"/tasks">) {
  const { status } = await searchParams;
  const filter = isStatus(status) ? status : null;
  const tasks = await listTasks();
  const shown = sortTasks(filter ? tasks.filter((task) => task.status === filter) : tasks);
  const links = [
    { label: `All (${tasks.length})`, href: "/tasks", current: !filter },
    ...STATUS_KEYS.map((key) => ({
      label: `${STATUSES[key]} (${tasks.filter((task) => task.status === key).length})`,
      href: `/tasks?status=${key}`,
      current: filter === key,
    })),
  ];

  return (
    <div className="tasks-grid">
      <section aria-labelledby="add-heading">
        <h2 id="add-heading">Add a task</h2>
        <TaskForm action={createTask} submitLabel="Add task" />
      </section>

      <section aria-labelledby="list-heading">
        <h2 id="list-heading">Tasks</h2>
        <nav aria-label="Filter by status" className="chips">
          {links.map(({ label, href, current }) => (
            <Link key={href} href={href} className="chip" aria-current={current ? "page" : undefined}>
              {label}
            </Link>
          ))}
        </nav>

        {tasks.length === 0 ? (
          <form action={addSampleTasks} className="card message">
            <p>No tasks yet. Add your own, or start with some examples.</p>
            <button type="submit" className="button">
              Add sample tasks
            </button>
          </form>
        ) : shown.length === 0 ? (
          <p className="card">No tasks with this status.</p>
        ) : (
          <ul className="task-list">
            {shown.map((task) => (
              <li key={task.id} className="card task">
                <div>
                  <h3>
                    <Link href={`/tasks/${task.id}`}>{task.title}</Link>
                  </h3>
                  {task.notes && <p className="task-notes">{task.notes}</p>}
                  {task.due && (
                    <p className="note">
                      Due <time dateTime={task.due}>{dateFormat.format(new Date(task.due))}</time>
                    </p>
                  )}
                </div>
                <StatusSelect task={task} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
