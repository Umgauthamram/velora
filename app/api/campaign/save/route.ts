import { randomUUID } from "node:crypto";
import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { requireActiveSession } from "../../../../lib/auth/session.ts";
import { getDb } from "../../../../lib/db/index.ts";
import { assets, projectAssets, projects } from "../../../../lib/db/schema.ts";
import { putPrivateObject, toBrowserAssetUrl } from "../../../../lib/storage/blob.ts";

const MAX_SAVE_BYTES = 12 * 1024 * 1024;
const ALLOWED_TYPES = new Map<string, string>([
  ["image/png", "png"],
  ["image/jpeg", "jpg"],
  ["image/webp", "webp"],
]);

const EDITED_FOLDER_NAME = "Edited Pictures";

export async function POST(req: Request) {
  const session = await requireActiveSession();
  if (!session.ok) {
    return NextResponse.json(
      { error: "UNAUTHORIZED", message: "Authentication required." },
      { status: 401 }
    );
  }

  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json(
      { error: "INVALID_FORM", message: "Expected multipart form data." },
      { status: 400 }
    );
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: "MISSING_FILE", message: "Image file is required." },
      { status: 400 }
    );
  }

  const ext = ALLOWED_TYPES.get(file.type);
  if (!ext) {
    return NextResponse.json(
      {
        error: "UNSUPPORTED_TYPE",
        message: "Only PNG, JPEG, and WebP images can be saved.",
      },
      { status: 415 }
    );
  }

  if (file.size <= 0 || file.size > MAX_SAVE_BYTES) {
    return NextResponse.json(
      {
        error: "INVALID_SIZE",
        message: "Image must be between 1 byte and 12 MB.",
      },
      { status: 413 }
    );
  }

  const widthRaw = Number(formData.get("width"));
  const heightRaw = Number(formData.get("height"));
  const sourceAssetIdRaw = formData.get("sourceAssetId");
  const sourceAssetId =
    typeof sourceAssetIdRaw === "string" && sourceAssetIdRaw.length <= 64
      ? sourceAssetIdRaw
      : null;

  const buffer = Buffer.from(await file.arrayBuffer());
  const storageKey = `users/${session.user.id}/campaign/${randomUUID()}.${ext}`;

  try {
    await putPrivateObject({
      key: storageKey,
      body: buffer,
      contentType: file.type,
    });

    const db = getDb();

    // Insert the saved edited asset.
    const [createdAsset] = await db
      .insert(assets)
      .values({
        ownerId: session.user.id,
        sourceAssetId: sourceAssetId || null,
        mediaType: "image",
        storageKey,
        mimeType: file.type,
        width: Number.isFinite(widthRaw) && widthRaw > 0 ? Math.round(widthRaw) : null,
        height: Number.isFinite(heightRaw) && heightRaw > 0 ? Math.round(heightRaw) : null,
      })
      .returning({
        id: assets.id,
        storageKey: assets.storageKey,
      });

    // Ensure the user's "Edited Pictures" folder exists under Collections.
    let [folder] = await db
      .select({ id: projects.id })
      .from(projects)
      .where(
        and(
          eq(projects.ownerId, session.user.id),
          eq(projects.name, EDITED_FOLDER_NAME)
        )
      )
      .limit(1);

    if (!folder) {
      [folder] = await db
        .insert(projects)
        .values({
          ownerId: session.user.id,
          name: EDITED_FOLDER_NAME,
          description: "Edited images saved from Campaign Studio.",
          coverAssetId: createdAsset.id,
        })
        .returning({ id: projects.id });
    }

    await db
      .insert(projectAssets)
      .values({
        projectId: folder.id,
        assetId: createdAsset.id,
        ownerId: session.user.id,
      })
      .onConflictDoNothing();

    return NextResponse.json({
      assetId: createdAsset.id,
      projectId: folder.id,
      projectName: EDITED_FOLDER_NAME,
      previewUrl: toBrowserAssetUrl(createdAsset.id, createdAsset.storageKey),
    });
  } catch {
    return NextResponse.json(
      { error: "SAVE_FAILED", message: "Could not save edited image." },
      { status: 500 }
    );
  }
}
