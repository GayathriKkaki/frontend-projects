"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { getUsers, logIn } from "./api";
import type { User } from "./server/users";
import { MAX_NAME } from "./session";

export default function LoginForm({ next }: { next: string }) {
  const router = useRouter();
  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("");
  const [users, setUsers] = useState<User[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    // The form works without the sample users, so a failure here needs no message.
    getUsers().then(setUsers, () => {});
  }, []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await logIn(login, password);
      router.replace(next);
      // Drops anything the browser kept from before the login.
      router.refresh();
    } catch (cause) {
      setBusy(false);
      setError(cause instanceof Error ? cause.message : "Login didn't work. Try again.");
    }
  }

  return (
    <form method="post" onSubmit={submit} className="practice-card">
      <label className="field">
        Email or username
        <input required maxLength={MAX_NAME} autoComplete="off" value={login} onChange={(event) => setLogin(event.target.value)} />
      </label>
      <label className="field">
        Password
        <input type="password" required autoComplete="off" value={password} onChange={(event) => setPassword(event.target.value)} />
      </label>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <button type="submit" className="button button-primary" disabled={busy}>
        {busy ? "Logging in…" : "Log in"}
      </button>
      {users.length > 0 && (
        <div role="group" aria-label="Fill in a sample user" className="chips">
          {users.map(({ name, email, role }) => (
            <button
              key={email}
              type="button"
              className="chip"
              onClick={() => {
                setLogin(email);
                setPassword("demo");
              }}
            >
              {name} ({role})
            </button>
          ))}
        </div>
      )}
    </form>
  );
}
