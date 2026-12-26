import type { Metadata } from "next";
import ProjectHeader from "@/components/ProjectHeader";
import Messenger from "@/features/messages/components/Messenger";

export const metadata: Metadata = {
  title: "Chat Messenger",
  description: "A messenger with delivery ticks, typing notices, long histories and sending while offline.",
};

export default function MessagesPage() {
  return (
    <>
      <ProjectHeader title="Chat Messenger" intro="Send a message, go offline, and see what waits and what gets through." />
      <main>
        <Messenger />
      </main>
      <footer className="site-footer">
        <p>The people are made up and their replies are automatic. Your messages never leave this browser.</p>
      </footer>
    </>
  );
}
