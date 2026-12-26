import { cookies } from "next/headers";
import { Suspense } from "react";
import LogoutButton from "@/features/auth/LogoutButton";
import { findUser } from "@/features/auth/server/users";
import { SESSION_COOKIE } from "@/features/auth/session";
import ThemeToggle from "./ThemeToggle";

async function Account() {
  const user = findUser((await cookies()).get(SESSION_COOKIE)?.value ?? "");
  if (!user) return null;
  return (
    <div className="account">
      <span className="account-name" title={user.email || user.name}>
        {user.name} ({user.role})
      </span>
      <LogoutButton />
    </div>
  );
}

export default function HeaderActions() {
  return (
    <div className="header-actions">
      <Suspense fallback={null}>
        <Account />
      </Suspense>
      <ThemeToggle />
    </div>
  );
}
