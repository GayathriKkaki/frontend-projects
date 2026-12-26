import { ViewTransition, type ReactElement } from "react";

/** Gives a project's title one identity, so it glides between its card and its page. */
export default function ProjectTitle({ title, children }: { title: string; children: ReactElement }) {
  return (
    <ViewTransition name={`title-${title.toLowerCase().replaceAll(" ", "-")}`} share="title-morph" default="none">
      {children}
    </ViewTransition>
  );
}
