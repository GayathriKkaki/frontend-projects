import type { User } from "./server/users";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`/api/auth/${path}`, options);
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(body?.error ?? "The server had a problem. Try again.");
  }
  return response.json();
}

export const getUsers = () => request<User[]>("users");
export const logOut = () => request<{ ok: true }>("logout", { method: "POST" });
export const logIn = (login: string, password: string) =>
  request<{ user: User }>("login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ login, password }),
  });
