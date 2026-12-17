import { desc, eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ProjectsGallery } from "../../components/projects/ProjectsGallery.tsx";
import { requireActiveSession } from "../../lib/auth/session.ts";
import { getDb } from "../../lib/db/index.ts";
import { assets, projectAssets, projects } from "../../lib/db/schema.ts";

async function ProjectsGate() {
  const session = await requireActiveSession();
  if (!session.ok) {
    redirect("/login?callbackUrl=/projects");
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
      coverByProject.set(link.projectId, link.storageKey);
    }
  }

  return (
    <ProjectsGallery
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
    <Suspense
      fallback={
        <div className="min-h-screen bg-[var(--bg-workspace)] text-[var(--text-secondary)] flex items-center justify-center text-sm">
          Loading projects...
        </div>
      }
    >
      <ProjectsGate />
    </Suspense>
  );
}
