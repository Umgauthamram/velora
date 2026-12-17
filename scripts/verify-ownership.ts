import { eq } from "drizzle-orm";
import crypto from "node:crypto";
import { getDb } from "../lib/db/index.ts";
import {
  getOwnedAsset,
  getOwnedProject,
} from "../lib/db/ownership.ts";
import { assets, projects, users } from "../lib/db/schema.ts";

async function main() {
  const db = getDb();
  const suffix = crypto.randomUUID().slice(0, 8);

  const [alex] = await db
    .insert(users)
    .values({ email: `alex-${suffix}@example.test`, displayName: "Alex Test" })
    .returning();

  const [sam] = await db
    .insert(users)
    .values({ email: `sam-${suffix}@example.test`, displayName: "Sam Test" })
    .returning();

  try {
    const sharedName = "Perfume Campaign";
    const [alexProject] = await db
      .insert(projects)
      .values({ ownerId: alex.id, name: sharedName })
      .returning();

    const [samProject] = await db
      .insert(projects)
      .values({ ownerId: sam.id, name: sharedName })
      .returning();

    const [samAsset] = await db
      .insert(assets)
      .values({
        ownerId: sam.id,
        mediaType: "image",
        storageKey: `private/sam/${suffix}.png`,
        mimeType: "image/png",
      })
      .returning();

    const alexOwnProject = await getOwnedProject(alex.id, alexProject.id);
    const alexReadingSamProject = await getOwnedProject(alex.id, samProject.id);
    const alexReadingSamAsset = await getOwnedAsset(alex.id, samAsset.id);

    if (!alexOwnProject || alexReadingSamProject !== null || alexReadingSamAsset !== null) {
      throw new Error("Ownership isolation check failed!");
    }

    console.log("Ownership isolation verified:", {
      sameProjectNameAllowed:
        alexProject.name === samProject.name && alexProject.id !== samProject.id,
      crossUserProjectBlocked: alexReadingSamProject === null,
      crossUserAssetBlocked: alexReadingSamAsset === null,
    });
  } finally {
    await db.delete(users).where(eq(users.id, alex.id));
    await db.delete(users).where(eq(users.id, sam.id));
  }
}

main().catch((err: unknown) => {
  console.error("Ownership verification failed:", err);
  process.exit(1);
});
