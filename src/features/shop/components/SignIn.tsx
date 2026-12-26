"use client";

import { useMutation, useQuery } from "@apollo/client/react";
import { useState, type FormEvent } from "react";
import { errorMessage } from "../client/client";
import { ME, SIGN_IN, SIGN_OUT } from "../client/queries";

type Props = { demo: { email: string; password: string } };

export default function SignIn({ demo }: Props) {
  const { data, loading, error } = useQuery(ME, { ssr: false });
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  // Each mutation writes the new visitor to the cache, which updates every component that shows them.
  const [signIn, signInResult] = useMutation(SIGN_IN, {
    update: (cache, result) => cache.writeQuery({ query: ME, data: { me: result.data?.signIn ?? null } }),
  });
  const [signOut, signOutResult] = useMutation(SIGN_OUT, {
    update: (cache) => cache.writeQuery({ query: ME, data: { me: null } }),
  });
  const problem = error ?? signInResult.error ?? signOutResult.error;

  function submit(event: FormEvent) {
    event.preventDefault();
    // A failure is shown through signInResult.error.
    signIn({ variables: { email, password } }).then(
      () => setPassword(""),
      () => {},
    );
  }

  return (
    <div className="card practice-card">
      {data?.me ? (
        <>
          <p>
            Signed in as <strong>{data.me.name}</strong> ({data.me.email})
          </p>
          <div className="actions">
            <button type="button" className="button" disabled={signOutResult.loading} onClick={() => void signOut().catch(() => {})}>
              Sign out
            </button>
          </div>
        </>
      ) : loading ? (
        <p role="status">Checking whether you&apos;re signed in…</p>
      ) : (
        <form className="practice-card" onSubmit={submit}>
          <h3>Sign in to order</h3>
          <p className="note">This is a demo, so don&apos;t enter a real password. Only the demo account works.</p>
          <label className="field">
            Email
            <input type="email" required autoComplete="off" value={email} onChange={(event) => setEmail(event.target.value)} />
          </label>
          <label className="field">
            Password
            <input type="password" required autoComplete="off" value={password} onChange={(event) => setPassword(event.target.value)} />
          </label>
          <div className="actions">
            <button type="submit" className="button button-primary" disabled={signInResult.loading}>
              {signInResult.loading ? "Signing in…" : "Sign in"}
            </button>
            <button
              type="button"
              className="button"
              onClick={() => {
                setEmail(demo.email);
                setPassword(demo.password);
              }}
            >
              Fill in the demo account
            </button>
          </div>
        </form>
      )}
      {problem && (
        <p className="error" role="alert">
          {errorMessage(problem)}
        </p>
      )}
    </div>
  );
}
