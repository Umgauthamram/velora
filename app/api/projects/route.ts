import { desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import {
  assertSameOrigin,
  requireActiveSession,
} from "../../../lib/auth/session.ts";
import { getDb } from "../../../lib/db/index.ts";
import { getOwnedAsset } from "../../../lib/db/ownership.ts";
import { assets, projectAssets, projects } from "../../../lib/db/schema.ts";
import { checkRateLimit } from "../../../lib/ratelimit/limiter.ts";
import { toBrowserAssetUrl } from "../../../lib/storage/blob.ts";
import { ensureDurableAssetStorage } from "../../../lib/storage/durable.ts";

export async function GET() {
  const session = await requireActiveSession();
  if (!session.ok) {
    return NextResponse.json(
      { ok: false, code: "AUTH_001", message: session.message },
      { status: session.reason === "SERVICE_UNAVAILABLE" ? 503 : 401 }
    );
  }

  const rl = await checkRateLimit("read", session.user.id);
  if (!rl.ok) {
    return NextResponse.json(
      { ok: false, code: rl.code, message: rl.message },
      { status: rl.status }
    );
  }

  const db = getDb();
  const rows = await db
    .select()
    .from(projects)
    .where(eq(projects.ownerId, session.user.id))
    .orderBy(desc(projects.updatedAt));

  const links = await db
    .select({
      projectId: projectAssets.projectId,
      assetId: assets.id,
      storageKey: assets.storageKey,
    })
    .from(projectAssets)
    .innerJoin(assets, eq(projectAssets.assetId, assets.id))
    .where(eq(projectAssets.ownerId, session.user.id));

  const countByProject = new Map<string, number>();
  const coverByProject = new Map<string, string>();
  for (const link of links) {
    countByProject.set(
      link.projectId,
      (countByProject.get(link.projectId) ?? 0) + 1
    );
    if (!coverByProject.has(link.projectId)) {
      coverByProject.set(
        link.projectId,
        toBrowserAssetUrl(link.assetId, link.storageKey)
      );
    }
  }

  return NextResponse.json({
    ok: true,
    projects: rows.map((p) => ({
      id: p.id,
      name: p.name,
      description: p.description,
      itemCount: countByProject.get(p.id) ?? 0,
      coverUrl: coverByProject.get(p.id) ?? null,
      updatedAt: p.updatedAt.toISOString(),
    })),
  });
}

export async function POST(request: Request) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json(
      { ok: false, code: "AUTH_003", message: "Invalid request origin." },
      { status: 403 }
    );
  }

  const session = await requireActiveSession();
  if (!session.ok) {
    return NextResponse.json(
      { ok: false, code: "AUTH_001", message: session.message },
      { status: session.reason === "SERVICE_UNAVAILABLE" ? 503 : 401 }
    );
  }

  const rl = await checkRateLimit("write", session.user.id);
  if (!rl.ok) {
    return NextResponse.json(
      { ok: false, code: rl.code, message: rl.message },
      { status: rl.status }
    );
  }

  const body = (await request.json()) as {
    name?: string;
    description?: string;
    assetId?: string;
  };
  const name = typeof body.name === "string" ? body.name.trim() : "";
  if (!name || name.length > 80) {
    return NextResponse.json(
      {
        ok: false,
        code: "INPUT_001",
        message: "Project name must be between 1 and 80 characters.",
      },
      { status: 422 }
    );
  }

  let verifiedAssetId: string | null = null;
  if (typeof body.assetId === "string" && body.assetId.trim()) {
    const owned = await getOwnedAsset(session.user.id, body.assetId.trim());
    if (!owned) {
      return NextResponse.json(
        { ok: false, code: "MEDIA_003", message: "This item is unavailable." },
        { status: 404 }
      );
    }
    try {
      const durable = await ensureDurableAssetStorage(owned, session.user.id);
      verifiedAssetId = durable.id;
    } catch {
      return NextResponse.json(
        {
          ok: false,
          code: "SYSTEM_001",
          message: "Could not copy media to private project storage.",
        },
        { status: 502 }
      );
    }
  }

  const db = getDb();
  const [created] = await db
    .insert(projects)
    .values({
      ownerId: session.user.id,
      name,
      description:
        typeof body.description === "string"
          ? body.description.trim() || null
          : null,
      coverAssetId: verifiedAssetId,
    })
    .returning();

  if (verifiedAssetId) {
    await db
      .insert(projectAssets)
      .values({
        projectId: created.id,
        assetId: verifiedAssetId,
        ownerId: session.user.id,
      })
      .onConflictDoNothing();
  }

  return NextResponse.json({ ok: true, project: created });
}
