import { cookies } from "next/headers";
import { findUser } from "@/features/auth/server/users";
import { SESSION_COOKIE } from "@/features/auth/session";

export async function GET() {
  const user = findUser((await cookies()).get(SESSION_COOKIE)?.value ?? "");
  return user ? Response.json({ user }) : Response.json({ error: "You're not logged in." }, { status: 401 });
}
