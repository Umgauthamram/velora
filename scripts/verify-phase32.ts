import fs from "node:fs";
import path from "node:path";
import { createServerAgentClient } from "../lib/fal/client.ts";
import {
  lookupCandidateModelEndpoints,
  MODEL_CANDIDATES,
  probeAgentSdkAccess,
} from "../lib/fal/provider.ts";

function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, "utf8");
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    let value = trimmed.slice(eqIdx + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!(key in process.env)) {
      process.env[key] = value;
    }
  }
}

async function main() {
  loadEnvLocal();

  console.log("=== Phase 32: Provider & Agent SDK Verification ===");
  const probe = await probeAgentSdkAccess();
  console.log("Env Status:", JSON.stringify(probe.env, null, 2));
  console.log("Agent Authenticated:", probe.agentAuthenticated);
  console.log("Agent Models Count:", probe.agentModels.length);
  if (probe.agentModels.length > 0) {
    console.log("Agent Models:", JSON.stringify(probe.agentModels, null, 2));
  }
  if (probe.preferencesError) {
    console.log("Preferences Check Note:", probe.preferencesError);
  }
  if (probe.probeError) {
    console.log("Probe Error:", probe.probeError);
  }

  if (!probe.agentAuthenticated) {
    console.log(
      "\n[BLOCKER] Agent SDK authentication failed with current FAL_KEY."
    );
    return;
  }

  // Optional write probe only when --write-probe is explicitly passed
  if (process.argv.includes("--write-probe")) {
    try {
      const agent = createServerAgentClient();
      const conv = await agent.conversations.create({
        title: "Velora Phase 32 Probe",
      });
      console.log("Agent Conversation Create: OK (id=" + conv.id + ")");
      await agent.conversations.delete(conv.id);
      console.log("Agent Conversation Delete: OK");
    } catch (err) {
      console.log(
        "Agent Conversation Create/Delete Error:",
        err instanceof Error ? err.message : String(err)
      );
    }
  }

  // Check primary candidate models in each category
  console.log("\n=== Candidate Model Lookup (Sample) ===");
  for (const candidate of MODEL_CANDIDATES) {
    try {
      const matches = await lookupCandidateModelEndpoints(
        candidate.searchKeywords,
        2
      );
      console.log(
        `[${candidate.category}] ${candidate.label}: ${
          matches.length > 0
            ? matches.map((m) => `${m.modelId} (${m.title})`).join(", ")
            : "no direct match"
        }`
      );
    } catch (err) {
      console.log(
        `[${candidate.category}] ${candidate.label}: lookup error - ${
          err instanceof Error ? err.message : String(err)
        }`
      );
    }
  }

  if (!probe.env.liveExecutionAllowed) {
    console.log(
      "\n[SAFE GUARD] AI_DAILY_BUDGET_USD is 0.00 — skipping billable agent.responses.create test per spending guard."
    );
  }
}

main().catch((err) => {
  console.error("Verification script failed:", err);
  process.exit(1);
});
