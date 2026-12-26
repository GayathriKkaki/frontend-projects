import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/features/auth/session";

/** Sends visitors who haven't logged in to the login page, then back to where they were going. */
export function proxy(request: NextRequest) {
  if (request.cookies.get(SESSION_COOKIE)?.value) return NextResponse.next();
  const { pathname, search } = request.nextUrl;
  const login = new URL("/login", request.url);
  if (pathname !== "/") login.searchParams.set("next", pathname + search);
  return NextResponse.redirect(login, 303);
}

// Pages only. The APIs hold nothing private.
export const config = { matcher: ["/((?!api/|_next/|login$|favicon.ico$).*)"] };
