import Link from "next/link";

export default function TaskNotFound() {
  return (
    <div className="card message">
      <h2>Task not found</h2>
      <p>It may have been deleted, or it was saved in another browser.</p>
      <p>
        <Link href="/tasks">See all tasks</Link>
      </p>
    </div>
  );
}
