import Link from "next/link";
import ThemeToggle from "./ThemeToggle";

export default function ProjectHeader({ title, intro }: { title: string; intro: string }) {
  return (
    <header className="site-header">
      <div>
        <Link href="/">All projects</Link>
        <h1>{title}</h1>
        <p>{intro}</p>
      </div>
      <ThemeToggle />
    </header>
  );
}
