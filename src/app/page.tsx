import type { CSSProperties } from "react";
import Link from "next/link";
import HeaderActions from "@/components/HeaderActions";
import ProjectPreview from "@/components/ProjectPreview";
import ProjectTitle from "@/components/ProjectTitle";
import { projects } from "@/projects";

export default function Home() {
  return (
    <>
      <header className="site-header home-header">
        <div>
          <h1>Frontend projects</h1>
          <p>Personal projects by Gayathri Kaki, built with React, Next.js and TypeScript.</p>
        </div>
        <HeaderActions />
      </header>
      <main>
        <ul className="project-list">
          {projects.map(({ href, title, summary, tags, tint, ...project }, i) => (
            <li key={href} className="card project-card" style={{ "--tint": tint, "--card": i } as CSSProperties}>
              <ProjectPreview href={href} />
              <div className="project-body">
                <ProjectTitle title={title}>
                  <h2>
                    {/* The link's ::after covers the card, so all of it is clickable. */}
                    <Link href={href}>{title}</Link>
                  </h2>
                </ProjectTitle>
                <p>{summary}</p>
                <ul className="project-tags" aria-label="Built with">
                  {tags.map((tag) => (
                    <li key={tag}>{tag}</li>
                  ))}
                </ul>
              </div>
              {"badge" in project && <span className="project-badge">{project.badge}</span>}
              <span className="project-arrow" aria-hidden="true">
                →
              </span>
            </li>
          ))}
        </ul>
      </main>
    </>
  );
}
