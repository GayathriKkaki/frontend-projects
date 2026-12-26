import type { Metadata } from "next";
import ProjectHeader from "@/components/ProjectHeader";

export const metadata: Metadata = {
  title: "Task Board",
  description: "Add, edit and track tasks with Next.js Server Components and Server Actions.",
};

export default function TasksLayout({ children }: LayoutProps<"/tasks">) {
  return (
    <>
      <ProjectHeader title="Task Board" intro="Add tasks, set due dates and track their status." />
      <main>{children}</main>
      <footer className="site-footer">
        <p>Your tasks are saved in this browser for 90 days, and only you can see them.</p>
      </footer>
    </>
  );
}
