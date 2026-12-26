import Link from "next/link";
import HeaderActions from "./HeaderActions";
import ProjectTitle from "./ProjectTitle";

export default function ProjectHeader({ title, intro }: { title: string; intro: string }) {
  return (
    <header className="site-header">
      <div>
        <Link href="/">All projects</Link>
        <ProjectTitle title={title}>
          <h1>{title}</h1>
        </ProjectTitle>
        <p>{intro}</p>
      </div>
      <HeaderActions />
    </header>
  );
}
