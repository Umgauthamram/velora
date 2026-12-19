import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { and, desc, eq } from "drizzle-orm";
import { CampaignWorkspace } from "../../components/campaign/CampaignWorkspace.tsx";
import { StudioSkeleton } from "../../components/ui/PageSkeletons.tsx";
import { requireActiveSession } from "../../lib/auth/session.ts";
import { getDb } from "../../lib/db/index.ts";
import { assets, projectAssets, projects } from "../../lib/db/schema.ts";
import { toBrowserAssetUrl } from "../../lib/storage/blob.ts";

export interface CampaignInitialAsset {
  id: string;
  url: string;
  mimeType: string;
  label: string;
}

export interface CampaignProjectImageOption {
  id: string;
  url: string;
  mimeType: string;
  projectName: string;
  createdAt: string;
}

async function CampaignGate({ assetId }: { assetId?: string }) {
  const session = await requireActiveSession();

  if (!session.ok) {
    if (session.reason === "SERVICE_UNAVAILABLE") {
      return (
        <main className="min-h-screen bg-[var(--bg-workspace)] text-[var(--text-primary)] flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 space-y-4 text-center">
            <h1 className="text-lg font-medium">
              Session service temporarily unavailable
            </h1>
            <p className="text-sm text-[var(--text-secondary)]">
              {session.message}
            </p>
            <div className="flex justify-center gap-3">
              <Link
                href="/campaign"
                className="h-10 px-4 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] text-sm font-medium inline-flex items-center"
              >
                Retry
              </Link>
              <Link
                href="/"
                className="h-10 px-4 rounded-lg border border-[var(--border-subtle)] text-sm font-medium inline-flex items-center"
              >
                Back home
              </Link>
            </div>
          </div>
        </main>
      );
    }

    redirect("/login?callbackUrl=/campaign");
  }

  const db = getDb();
  let initialAsset: CampaignInitialAsset | null = null;
  let initialAssetError: string | null = null;

  if (assetId) {
    const [ownedAsset] = await db
      .select({
        id: assets.id,
        storageKey: assets.storageKey,
        mimeType: assets.mimeType,
        mediaType: assets.mediaType,
      })
      .from(assets)
      .where(and(eq(assets.id, assetId), eq(assets.ownerId, session.user.id)))
      .limit(1);

    if (!ownedAsset) {
      initialAssetError =
        "The selected image could not be found or you do not have access to it.";
    } else if (
      ownedAsset.mediaType === "video" ||
      !ownedAsset.mimeType.startsWith("image/") ||
      ownedAsset.mimeType.includes("svg")
    ) {
      initialAssetError =
        "Only supported raster images (PNG, JPEG, WebP) can be opened in Campaign Studio.";
    } else {
      initialAsset = {
        id: ownedAsset.id,
        url: toBrowserAssetUrl(ownedAsset.id, ownedAsset.storageKey),
        mimeType: ownedAsset.mimeType,
        label: `Asset ${ownedAsset.id.slice(0, 8)}`,
      };
    }
  }

  const savedRows = await db
    .select({
      id: assets.id,
      storageKey: assets.storageKey,
      mimeType: assets.mimeType,
      mediaType: assets.mediaType,
      projectName: projects.name,
      createdAt: projectAssets.createdAt,
    })
    .from(projectAssets)
    .innerJoin(projects, eq(projectAssets.projectId, projects.id))
    .innerJoin(assets, eq(projectAssets.assetId, assets.id))
    .where(eq(projects.ownerId, session.user.id))
    .orderBy(desc(projectAssets.createdAt))
    .limit(40);

  const projectImages: CampaignProjectImageOption[] = savedRows
    .filter(
      (row) =>
        row.mediaType !== "video" &&
        row.mimeType.startsWith("image/") &&
        !row.mimeType.includes("svg")
    )
    .map((row) => ({
      id: row.id,
      url: toBrowserAssetUrl(row.id, row.storageKey),
      mimeType: row.mimeType,
      projectName: row.projectName,
      createdAt: row.createdAt.toISOString(),
    }));

  return (
    <CampaignWorkspace
      userRole={session.user.role}
      initialAsset={initialAsset}
      initialAssetError={initialAssetError}
      projectImages={projectImages}
    />
  );
}

export default async function CampaignPage({
  searchParams,
}: {
  searchParams: Promise<{ assetId?: string }>;
}) {
  const params = await searchParams;
  return (
    <Suspense fallback={<StudioSkeleton />}>
      <CampaignGate assetId={params.assetId} />
    </Suspense>
  );
}
