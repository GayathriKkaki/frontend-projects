import Link from "next/link";

export default function WorkspaceNotFound() {
  return (
    <div className="card message">
      <h2>Workspace not found</h2>
      <p>
        <Link href="/workspaces">Back to all workspaces</Link>
      </p>
    </div>
  );
}
