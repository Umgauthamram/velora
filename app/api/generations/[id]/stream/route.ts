import { requireActiveSession } from "../../../../../lib/auth/session.ts";
import { getOwnedGeneration } from "../../../../../lib/db/ownership.ts";
import { streamAgentResponse } from "../../../../../lib/fal/agent.ts";
import {
  pollAndAdvanceGeneration,
  syncGenerationFromAgentResponse,
  type GenerationSnapshot,
} from "../../../../../lib/generations/runner.ts";

function isTerminalOrPaused(status: GenerationSnapshot["status"]): boolean {
  return (
    status === "completed" ||
    status === "failed" ||
    status === "cancelled" ||
    status === "awaiting_input"
  );
}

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
      const sendSnapshot = (payload: GenerationSnapshot) => {
        controller.enqueue(
          encoder.encode(`event: snapshot\ndata: ${JSON.stringify(payload)}\n\n`)
        );
      };

      try {
        const gen = await getOwnedGeneration(session.user.id, id);
        if (!gen) {
          controller.enqueue(
            encoder.encode(
              `event: error\ndata: ${JSON.stringify({
                code: "MEDIA_003",
                message: "This item is unavailable.",
              })}\n\n`
            )
          );
          return;
        }

        const isSimulated = Boolean(gen.providerResponseId?.startsWith("sim:"));

        if (
          !isSimulated &&
          gen.providerResponseId &&
          process.env.FAL_KEY?.trim() &&
          !isTerminalOrPaused(gen.status)
        ) {
          let lastKey = "";
          try {
            for await (const view of streamAgentResponse(
              gen.providerResponseId,
              request.signal
            )) {
              if (request.signal.aborted) break;

              const current = await getOwnedGeneration(session.user.id, id);
              if (!current) break;

              const snapshot = await syncGenerationFromAgentResponse(
                current,
                session.user.id,
                view
              );

              const key = `${snapshot.status}:${snapshot.updatedAt}:${snapshot.outputText ?? ""}`;
              if (key !== lastKey) {
                lastKey = key;
                sendSnapshot(snapshot);
              }

              if (isTerminalOrPaused(snapshot.status)) {
                return;
              }
            }
          } catch {
            // Fall through to poll-based recovery if stream closes or errors
          }
        }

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

          if (isTerminalOrPaused(snapshot.status)) {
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
