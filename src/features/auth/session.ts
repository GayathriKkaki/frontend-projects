/** Holds the name the visitor typed. This is a sample login, not real security: anyone can choose any name. */
export const SESSION_COOKIE = "demo-user";
export const MAX_NAME = 60;

/** Where to go after logging in. Anything outside this site becomes the home page. */
export function safeNext(next: unknown): string {
  if (typeof next !== "string") return "/";
  try {
    const base = "http://site.invalid";
    const url = new URL(next, base);
    const path = url.pathname + url.search;
    return url.origin === base && !path.startsWith("//") ? path : "/";
  } catch {
    return "/";
  }
}
