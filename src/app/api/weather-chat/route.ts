import Anthropic from "@anthropic-ai/sdk";
import { answer } from "@/features/weather/chat/assistant";
import { parseMessages, type ChatEvent } from "@/features/weather/chat/protocol";
import { DEFAULT_VIEW, mergeView } from "@/features/weather/lib/weather";

// Best-effort limit per visitor. It is held in memory, so each server instance
// counts separately: also set a spend limit in the Claude Console.
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 15;
const visits = new Map<string, number[]>();

function isRateLimited(visitor: string) {
  const now = Date.now();
  for (const [key, times] of visits) {
    if (now - times[times.length - 1] > WINDOW_MS) visits.delete(key);
  }
  const recent = (visits.get(visitor) ?? []).filter((time) => now - time < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) return true;
  visits.set(visitor, [...recent, now]);
  return false;
}

const fail = (error: string, status: number) => Response.json({ error }, { status });

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const messages = parseMessages(body?.messages);
  const view = mergeView(body?.view, DEFAULT_VIEW);
  if (!messages || !view) return fail("That question couldn't be read. Please try a shorter one.", 400);

  if (!process.env.ANTHROPIC_API_KEY) return fail("Typed questions aren't switched on.", 503);

  const visitor = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (isRateLimited(visitor)) return fail("That's a lot of questions! Please try again in a few minutes.", 429);

  const abort = new AbortController();
  request.signal.addEventListener("abort", () => abort.abort());

  try {
    const client = new Anthropic({ timeout: 30_000, maxRetries: 1 });
    const events = answer(client, messages, view, abort.signal);
    // Wait for the first event, so earlier failures still get a real error status.
    const first = await events.next();
    if (first.done) return fail("Something went wrong. Please try again.", 502);

    const encoder = new TextEncoder();
    const encode = (event: ChatEvent) => encoder.encode(`${JSON.stringify(event)}\n`);
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(encode(first.value));
      },
      async pull(controller) {
        try {
          const next = await events.next();
          if (next.done) controller.close();
          else controller.enqueue(encode(next.value));
        } catch (error) {
          console.error("Chat stream interrupted:", error);
          controller.error(error);
        }
      },
      cancel() {
        abort.abort();
      },
    });
    return new Response(stream, {
      headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store" },
    });
  } catch (error) {
    if (error instanceof Anthropic.RateLimitError) {
      return fail("The assistant is busy right now. Please try again in a minute.", 429);
    }
    console.error("Chat request failed:", error);
    return fail("The assistant isn't available right now. The suggested questions still work.", 503);
  }
}
