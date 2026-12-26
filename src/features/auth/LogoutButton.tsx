"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { logOut } from "./api";

export default function LogoutButton() {
  const router = useRouter();
  const [state, setState] = useState<"idle" | "busy" | "failed">("idle");

  async function leave() {
    setState("busy");
    try {
      await logOut();
      router.replace("/login");
      // Drops the pages the browser kept from this login.
      router.refresh();
    } catch {
      setState("failed");
    }
  }

  return (
    <>
      <button type="button" className="button" disabled={state === "busy"} onClick={leave}>
        {state === "busy" ? "Logging out…" : "Log out"}
      </button>
      {state === "failed" && (
        <span className="error" role="alert">
          That didn&apos;t work. Try again.
        </span>
      )}
    </>
  );
}
