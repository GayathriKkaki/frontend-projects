import type { Metadata } from "next";
import { Suspense } from "react";
import ThemeToggle from "@/components/ThemeToggle";
import LoginForm from "@/features/auth/LoginForm";
import { safeNext } from "@/features/auth/session";

export const metadata: Metadata = { title: "Log in" };

async function Form({ searchParams }: Pick<PageProps<"/login">, "searchParams">) {
  return <LoginForm next={safeNext((await searchParams).next)} />;
}

export default function LoginPage(props: PageProps<"/login">) {
  return (
    <main className="login">
      <div className="card login-card">
        <h1>Welcome</h1>
        <p>Log in to see the projects.</p>
        <Suspense fallback={<p role="status">Loading…</p>}>
          <Form searchParams={props.searchParams} />
        </Suspense>
        <p className="note">This is a sample login. Any name and password work, so don&apos;t use a real password.</p>
      </div>
      <ThemeToggle />
    </main>
  );
}
