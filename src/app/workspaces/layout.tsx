import type { Metadata } from "next";
import ProjectHeader from "@/components/ProjectHeader";

export const metadata: Metadata = {
  title: "Team Workspaces",
  description: "One app serving three organisations, each with its own look, words, features and private data.",
};

export default function WorkspacesLayout({ children }: LayoutProps<"/workspaces">) {
  return (
    <>
      <ProjectHeader title="Team Workspaces" intro="One app, three organisations. Switch person to see what changes." />
      <main>{children}</main>
      <footer className="site-footer">
        <p>The organisations, people and records are made up. Switching person is part of the demo, not a real sign-in.</p>
      </footer>
    </>
  );
}
