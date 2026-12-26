import { cookies } from "next/headers";
import { findUser } from "@/features/auth/server/users";
import { MAX_NAME, SESSION_COOKIE } from "@/features/auth/session";

/** Accepts any name and password. The password is only checked for being there, and is never stored or logged. */
export async function POST(request: Request) {
  // Browsers can't send JSON from another site without permission, which stops forged requests.
  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    return Response.json({ error: "Send JSON." }, { status: 415 });
  }
  const body = await request.json().catch(() => null);
  const login = typeof body?.login === "string" ? body.login.trim().slice(0, MAX_NAME) : "";
  const user = findUser(login);
  if (!user || typeof body?.password !== "string" || !body.password) {
    return Response.json({ error: "Enter any name and any password." }, { status: 400 });
  }
  (await cookies()).set(SESSION_COOKIE, login, { httpOnly: true, sameSite: "lax", maxAge: 60 * 60 * 24 * 7 });
  return Response.json({ user });
}
