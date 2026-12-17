import { and, desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import {
  assertSameOrigin,
  requireActiveSession,
} from "../../../../lib/auth/session.ts";
import { getDb } from "../../../../lib/db/index.ts";
import { getOwnedAsset, getOwnedProject } from "../../../../lib/db/ownership.ts";
import { assets, projectAssets, projects } from "../../../../lib/db/schema.ts";
import { toBrowserAssetUrl } from "../../../../lib/storage/blob.ts";
import { ensureDurableAssetStorage } from "../../../../lib/storage/durable.ts";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireActiveSession();
  if (!session.ok) {
    return NextResponse.json(
      { ok: false, code: "AUTH_001", message: session.message },
      { status: session.reason === "SERVICE_UNAVAILABLE" ? 503 : 401 }
    );
  }

  const { id } = await context.params;
  const project = await getOwnedProject(session.user.id, id);
  if (!project) {
    return NextResponse.json(
      { ok: false, code: "MEDIA_003", message: "This item is unavailable." },
      { status: 404 }
    );
  }

  const db = getDb();
  const items = await db
    .select({
      assetId: assets.id,
      mediaType: assets.mediaType,
      mimeType: assets.mimeType,
      storageKey: assets.storageKey,
      savedAt: projectAssets.createdAt,
    })
    .from(projectAssets)
    .innerJoin(assets, eq(projectAssets.assetId, assets.id))
    .where(
      and(
        eq(projectAssets.projectId, project.id),
        eq(projectAssets.ownerId, session.user.id)
      )
    )
    .orderBy(desc(projectAssets.createdAt));

  return NextResponse.json({
    ok: true,
    project: {
      id: project.id,
      name: project.name,
      description: project.description,
      updatedAt: project.updatedAt.toISOString(),
    },
    items: items.map((item) => ({
      id: item.assetId,
      mediaType: item.mediaType,
      mimeType: item.mimeType,
      previewUrl: toBrowserAssetUrl(item.assetId, item.storageKey),
      savedAt: item.savedAt.toISOString(),
    })),
  });
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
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

  const { id } = await context.params;
  const project = await getOwnedProject(session.user.id, id);
  if (!project) {
    return NextResponse.json(
      { ok: false, code: "MEDIA_003", message: "This item is unavailable." },
      { status: 404 }
    );
  }

  const body = (await request.json()) as { assetId?: string };
  const assetId = typeof body.assetId === "string" ? body.assetId.trim() : "";
  if (!assetId) {
    return NextResponse.json(
      { ok: false, code: "INPUT_001", message: "Select an item to save." },
      { status: 400 }
    );
  }

  const asset = await getOwnedAsset(session.user.id, assetId);
  if (!asset) {
    return NextResponse.json(
      { ok: false, code: "MEDIA_003", message: "This item is unavailable." },
      { status: 404 }
    );
  }

  let durableAsset = asset;
  try {
    durableAsset = await ensureDurableAssetStorage(asset, session.user.id);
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

  const db = getDb();
  await db
    .insert(projectAssets)
    .values({
      projectId: project.id,
      assetId: durableAsset.id,
      ownerId: session.user.id,
    })
    .onConflictDoNothing();

  await db
    .update(projects)
    .set({
      coverAssetId: project.coverAssetId ?? durableAsset.id,
      updatedAt: new Date(),
    })
    .where(eq(projects.id, project.id));

  return NextResponse.json({ ok: true });
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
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

  const { id } = await context.params;
  const project = await getOwnedProject(session.user.id, id);
  if (!project) {
    return NextResponse.json(
      { ok: false, code: "MEDIA_003", message: "This item is unavailable." },
      { status: 404 }
    );
  }

  const url = new URL(request.url);
  const assetId = url.searchParams.get("assetId");
  const db = getDb();

  if (assetId) {
    await db
      .delete(projectAssets)
      .where(
        and(
          eq(projectAssets.projectId, project.id),
          eq(projectAssets.assetId, assetId),
          eq(projectAssets.ownerId, session.user.id)
        )
      );
    return NextResponse.json({ ok: true });
  }

  await db
    .delete(projects)
    .where(
      and(eq(projects.id, project.id), eq(projects.ownerId, session.user.id))
    );

  return NextResponse.json({ ok: true });
}
