import { requireActiveSession } from "../../../../../lib/auth/session.ts";
import { pollAndAdvanceGeneration } from "../../../../../lib/generations/runner.ts";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireActiveSession();
  if (!session.ok) {
    return new Response(
      JSON.stringify({
        ok: false,
        code: session.reason === "SUSPENDED" ? "AUTH_003" : "AUTH_001",
        message: session.message,
      }),
      {
        status: session.reason === "SERVICE_UNAVAILABLE" ? 503 : 401,
        headers: { "Content-Type": "application/json" },
      }
    );
  }

  const { id } = await context.params;
  const encoder = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const sendSnapshot = (payload: unknown) => {
        controller.enqueue(
          encoder.encode(`event: snapshot\ndata: ${JSON.stringify(payload)}\n\n`)
        );
      };

      try {
        for (let i = 0; i < 60; i++) {
          if (request.signal.aborted) break;

          const snapshot = await pollAndAdvanceGeneration(id, session.user.id);
          if (!snapshot) {
            controller.enqueue(
              encoder.encode(
                `event: error\ndata: ${JSON.stringify({
                  code: "MEDIA_003",
                  message: "This item is unavailable.",
                })}\n\n`
              )
            );
            break;
          }

          sendSnapshot(snapshot);

          if (
            snapshot.status === "completed" ||
            snapshot.status === "failed" ||
            snapshot.status === "cancelled" ||
            snapshot.status === "awaiting_input"
          ) {
            break;
          }

          await new Promise((resolve) => setTimeout(resolve, 750));
        }
      } catch {
        controller.enqueue(
          encoder.encode(
            `event: error\ndata: ${JSON.stringify({
              code: "GEN_003",
              message: "We lost the connection. Checking your result.",
            })}\n\n`
          )
        );
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
