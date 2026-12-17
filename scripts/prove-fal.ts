import { DEFAULT_IMAGE_MODEL, generateSingleImage } from "../lib/fal/client.ts";

const prompt =
  process.argv.slice(2).join(" ").trim() ||
  "Create one photo of a matte black perfume bottle on pale stone in soft morning light.";

async function main() {
  console.log("Submitting one proof generation to fal.ai...");
  console.log(`Model: ${DEFAULT_IMAGE_MODEL}`);

  const result = await generateSingleImage({ prompt });

  console.log(
    JSON.stringify(
      {
        requestLabel: result.requestLabel,
        requestId: result.requestId,
        model: result.model,
        durationMs: result.durationMs,
        statuses: result.statuses,
        image: result.image,
      },
      null,
      2
    )
  );
}

main().catch((err: unknown) => {
  if (err && typeof err === "object") {
    const e = err as { message?: string; status?: number; body?: unknown };
    console.error("fal proof failed:", {
      message: e.message ?? String(err),
      status: e.status,
      body: e.body,
    });
  } else {
    console.error("fal proof failed:", String(err));
  }
  process.exit(1);
});
