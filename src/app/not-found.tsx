import Link from "next/link";

export default function NotFound() {
  return (
    <main>
      <div className="card message">
        <h1>Page not found</h1>
        <p>
          <Link href="/">See all projects</Link>
        </p>
      </div>
    </main>
  );
}
