import { cookies } from "next/headers";
import { execute } from "@/features/shop/server/schema";

const MAX_BODY = 10_000;
// This only marks the shared demo account as signed in. A real shop would store
// a random session ID here and look it up on the server.
const SESSION = "shop-demo-session";

const fail = (message: string, status: number) => Response.json({ errors: [{ message }] }, { status });

export async function POST(request: Request) {
  // Browsers can't send JSON from another site without permission, which stops forged requests.
  if (!request.headers.get("content-type")?.startsWith("application/json")) return fail("Send JSON.", 415);
  const text = await request.text();
  if (text.length > MAX_BODY) return fail("That request is too large.", 413);

  let body: { query?: unknown; variables?: unknown } | null;
  try {
    body = JSON.parse(text);
  } catch {
    return fail("That request isn't valid JSON.", 400);
  }
  if (typeof body?.query !== "string") return fail("Send a query.", 400);
  const variables = typeof body.variables === "object" && body.variables ? (body.variables as Record<string, unknown>) : undefined;

  const jar = await cookies();
  const result = await execute(body.query, variables, {
    signedIn: jar.has(SESSION),
    setSignedIn(signedIn) {
      if (signedIn) jar.set(SESSION, "1", { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/" });
      else jar.delete(SESSION);
    },
  });
  return Response.json(result);
}
