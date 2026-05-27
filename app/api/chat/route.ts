import { Agent, CursorAgentError } from "@cursor/sdk";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: Request) {
  // Vercel serverless functions have a read-only filesystem except /tmp.
  // The Cursor SDK writes agent state to ~/.cursor/... so we redirect HOME to /tmp.
  if (process.env.VERCEL) {
    process.env.HOME = "/tmp";
  }

  const { messages, apiKey } = await req.json();
  const userMessage: string = messages.at(-1)?.content ?? "";

  const resolvedKey: string = apiKey || process.env.CURSOR_API_KEY || "";

  if (!resolvedKey) {
    return new Response(
      "[Error: No API key configured. Enter your Cursor API key in Settings, or set CURSOR_API_KEY as an environment variable.]",
      { status: 200, headers: { "Content-Type": "text/plain; charset=utf-8" } }
    );
  }

  const encoder = new TextEncoder();
  const { readable, writable } = new TransformStream<Uint8Array>();
  const writer = writable.getWriter();

  (async () => {
    try {
      await using agent = await Agent.create({
        apiKey: resolvedKey,
        model: { id: "composer-2.5" },
        local: { cwd: process.cwd() },
      });

      const run = await agent.send(userMessage);

      for await (const event of run.stream()) {
        if (event.type === "assistant") {
          for (const block of event.message.content) {
            if (block.type === "text") {
              await writer.write(encoder.encode(block.text));
            }
          }
        }
      }

      await run.wait();
    } catch (err) {
      if (err instanceof CursorAgentError) {
        await writer.write(
          encoder.encode(`\n\n[Error: ${err.message}]`)
        );
      } else {
        await writer.write(
          encoder.encode(`\n\n[Error: Unexpected error occurred. Please try again.]`)
        );
      }
    } finally {
      await writer.close();
    }
  })();

  return new Response(readable, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
