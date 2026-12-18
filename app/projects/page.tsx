import { desc, eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ProjectsGallery } from "../../components/projects/ProjectsGallery.tsx";
import { ProjectsSkeleton } from "../../components/ui/PageSkeletons.tsx";
import { requireActiveSession } from "../../lib/auth/session.ts";
import { getDb } from "../../lib/db/index.ts";
import { assets, projectAssets, projects } from "../../lib/db/schema.ts";
import { toBrowserAssetUrl } from "../../lib/storage/blob.ts";

async function ProjectsGate() {
  const session = await requireActiveSession();
  if (!session.ok) {
    redirect("/login?callbackUrl=/projects");
  }

  const db = getDb();
  const [rows, links] = await Promise.all([
    db
      .select()
      .from(projects)
      .where(eq(projects.ownerId, session.user.id))
      .orderBy(desc(projects.updatedAt)),
    db
      .select({
        projectId: projectAssets.projectId,
        assetId: assets.id,
        storageKey: assets.storageKey,
      })
      .from(projectAssets)
      .innerJoin(assets, eq(projectAssets.assetId, assets.id))
      .where(eq(projectAssets.ownerId, session.user.id)),
  ]);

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

  return (
    <ProjectsGallery
      userRole={session.user.role}
      initialProjects={rows.map((p) => ({
        id: p.id,
        name: p.name,
        description: p.description,
        itemCount: countByProject.get(p.id) ?? 0,
        coverUrl: coverByProject.get(p.id) ?? null,
        updatedAt: p.updatedAt.toISOString(),
      }))}
    />
  );
}

export default function ProjectsPage() {
  return (
    <Suspense fallback={<ProjectsSkeleton />}>
      <ProjectsGate />
    </Suspense>
  );
}
