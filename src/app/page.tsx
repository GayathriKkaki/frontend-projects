import Link from "next/link";
import ThemeToggle from "@/components/ThemeToggle";
import { projects } from "@/projects";

export default function Home() {
  return (
    <>
      <header className="site-header">
        <div>
          <h1>Frontend projects</h1>
          <p>Personal projects by Gayathri Kaki, built with React, Next.js and TypeScript.</p>
        </div>
        <ThemeToggle />
      </header>
      <main>
        <ul className="project-list">
          {projects.map(({ href, title, summary, tags }) => (
            <li key={href} className="card">
              <h2>
                <Link href={href}>{title}</Link>
              </h2>
              <p>{summary}</p>
              <p className="note">{tags.join(" · ")}</p>
            </li>
          ))}
        </ul>
      </main>
    </>
  );
}
