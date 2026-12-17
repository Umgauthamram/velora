"use client";

import { ArrowLeft, Download, FolderPlus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { VeloraLogo } from "../ui/VeloraLogo.tsx";

export interface ProjectSummary {
  id: string;
  name: string;
  description: string | null;
  itemCount: number;
  coverUrl: string | null;
  updatedAt: string;
}

interface ProjectDetailItem {
  id: string;
  mediaType: "image" | "video";
  mimeType: string;
  previewUrl: string;
  savedAt: string;
}

export function ProjectsGallery({
  initialProjects,
}: {
  initialProjects: ProjectSummary[];
}) {
  const [projects, setProjects] = useState<ProjectSummary[]>(initialProjects);
  const [newName, setNewName] = useState("");
  const [creating, setCreating] = useState(false);
  const [selectedProject, setSelectedProject] = useState<ProjectSummary | null>(
    null
  );
  const [projectItems, setProjectItems] = useState<ProjectDetailItem[]>([]);
  const [loadingItems, setLoadingItems] = useState(false);

  async function handleCreateProject(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed || creating) return;
    setCreating(true);
    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: trimmed }),
      });
      const data = (await res.json()) as {
        ok: boolean;
        project?: {
          id: string;
          name: string;
          description: string | null;
          updatedAt: string;
        };
        message?: string;
      };
      if (!res.ok || !data.ok || !data.project) {
        toast.error(data.message ?? "Could not create project.");
        return;
      }

      setProjects((prev) => [
        {
          id: data.project!.id,
          name: data.project!.name,
          description: data.project!.description,
          itemCount: 0,
          coverUrl: null,
          updatedAt: data.project!.updatedAt,
        },
        ...prev,
      ]);
      setNewName("");
      toast.success("Project created.");
    } catch {
      toast.error("Could not create project.");
    } finally {
      setCreating(false);
    }
  }

  async function handleOpenProject(project: ProjectSummary) {
    setSelectedProject(project);
    setLoadingItems(true);
    try {
      const res = await fetch(`/api/projects/${project.id}`);
      const data = (await res.json()) as {
        ok: boolean;
        items?: ProjectDetailItem[];
        message?: string;
      };
      if (!res.ok || !data.ok) {
        toast.error(data.message ?? "Could not load project.");
        return;
      }
      setProjectItems(data.items ?? []);
    } catch {
      toast.error("Could not load project.");
    } finally {
      setLoadingItems(false);
    }
  }

  async function handleDeleteProject(projectId: string) {
    try {
      const res = await fetch(`/api/projects/${projectId}`, {
        method: "DELETE",
      });
      const data = (await res.json()) as { ok: boolean; message?: string };
      if (!res.ok || !data.ok) {
        toast.error(data.message ?? "Could not delete project.");
        return;
      }
      setProjects((prev) => prev.filter((p) => p.id !== projectId));
      if (selectedProject?.id === projectId) {
        setSelectedProject(null);
        setProjectItems([]);
      }
      toast.success("Project deleted.");
    } catch {
      toast.error("Could not delete project.");
    }
  }

  async function handleRemoveAsset(projectId: string, assetId: string) {
    try {
      const res = await fetch(
        `/api/projects/${projectId}?assetId=${encodeURIComponent(assetId)}`,
        { method: "DELETE" }
      );
      const data = (await res.json()) as { ok: boolean; message?: string };
      if (!res.ok || !data.ok) {
        toast.error(data.message ?? "Could not remove item.");
        return;
      }
      setProjectItems((prev) => prev.filter((i) => i.id !== assetId));
      setProjects((prev) =>
        prev.map((p) =>
          p.id === projectId
            ? { ...p, itemCount: Math.max(0, p.itemCount - 1) }
            : p
        )
      );
      toast.success("Removed from project.");
    } catch {
      toast.error("Could not remove item.");
    }
  }

  return (
    <div className="min-h-screen bg-[var(--bg-workspace)] text-[var(--text-primary)] flex flex-col">
      <header className="h-[60px] border-b border-[var(--border-subtle)] px-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 font-medium">
          <Link
            href="/studio"
            aria-label="Back to Studio"
            title="Back to Studio"
            className="h-8 w-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] inline-flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent-brand)] transition-colors"
          >
            <ArrowLeft size={16} aria-hidden="true" />
          </Link>
          <Link
            href="/studio"
            aria-label="Velora Studio"
            className="inline-flex items-center hover:opacity-85 transition-opacity"
          >
            <VeloraLogo size={24} />
          </Link>
          <span>Projects</span>
        </div>
      </header>

      <main className="flex-1 w-full px-6 py-8 space-y-8">
        <form
          onSubmit={handleCreateProject}
          className="flex flex-wrap items-center gap-3"
        >
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="New private project name..."
            maxLength={80}
            className="h-10 flex-1 min-w-[220px] max-w-md rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3.5 text-sm focus:outline-none focus:border-[var(--accent-brand)]"
          />
          <button
            type="submit"
            disabled={!newName.trim() || creating}
            className="h-10 px-4 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] text-sm font-medium inline-flex items-center gap-2 disabled:opacity-50 cursor-pointer"
          >
            <FolderPlus size={16} aria-hidden="true" />
            <span>{creating ? "Creating..." : "New project"}</span>
          </button>
        </form>

        {selectedProject ? (
          <section className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <button
                  type="button"
                  onClick={() => setSelectedProject(null)}
                  className="text-xs text-[var(--accent-brand)] hover:underline cursor-pointer"
                >
                  All projects
                </button>
                <h1 className="text-xl font-medium mt-1">
                  {selectedProject.name}
                </h1>
              </div>
              <button
                type="button"
                onClick={() => void handleDeleteProject(selectedProject.id)}
                className="h-9 px-3 rounded-lg border border-red-400/50 text-red-500 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 size={14} aria-hidden="true" />
                <span>Delete project</span>
              </button>
            </div>

            {loadingItems ? (
              <p className="text-sm text-[var(--text-secondary)]">
                Loading saved items...
              </p>
            ) : projectItems.length === 0 ? (
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-8 text-center text-sm text-[var(--text-secondary)]">
                No items saved in this project yet.
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {projectItems.map((item) => (
                  <article
                    key={item.id}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] overflow-hidden flex flex-col"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.previewUrl}
                      alt="Saved workspace asset"
                      className="w-full aspect-[4/3] object-cover bg-[var(--bg-sidebar)]"
                    />
                    <div className="p-3 flex items-center justify-between gap-2 border-t border-[var(--border-subtle)]">
                      <a
                        href={item.previewUrl}
                        download={`velora-${item.id.slice(0, 8)}.png`}
                        className="h-8 px-2.5 rounded-lg border border-[var(--border-subtle)] text-xs font-medium inline-flex items-center gap-1.5"
                      >
                        <Download size={14} aria-hidden="true" />
                        <span>Download</span>
                      </a>
                      <button
                        type="button"
                        onClick={() =>
                          void handleRemoveAsset(selectedProject.id, item.id)
                        }
                        className="h-8 px-2.5 rounded-lg border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)] hover:text-red-500 cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        ) : projects.length === 0 ? (
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-10 text-center space-y-2">
            <p className="text-base font-medium">No private projects yet</p>
            <p className="text-sm text-[var(--text-secondary)]">
              Create a project above or save any generated image from Studio.
            </p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {projects.map((project) => (
              <article
                key={project.id}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] overflow-hidden flex flex-col"
              >
                <button
                  type="button"
                  onClick={() => void handleOpenProject(project)}
                  className="text-left flex-1 cursor-pointer"
                >
                  <div className="aspect-[16/9] bg-[var(--bg-sidebar)] border-b border-[var(--border-subtle)] flex items-center justify-center overflow-hidden">
                    {project.coverUrl ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={project.coverUrl}
                        alt={project.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <VeloraLogo size={32} />
                    )}
                  </div>
                  <div className="p-4 space-y-1">
                    <h2 className="text-sm font-medium truncate">
                      {project.name}
                    </h2>
                    <p className="text-xs text-[var(--text-secondary)]">
                      {project.itemCount}{" "}
                      {project.itemCount === 1 ? "item" : "items"}
                    </p>
                  </div>
                </button>
                <div className="px-4 pb-3 flex justify-end">
                  <button
                    type="button"
                    aria-label={`Delete ${project.name}`}
                    onClick={() => void handleDeleteProject(project.id)}
                    className="text-xs text-[var(--text-secondary)] hover:text-red-500 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 size={13} aria-hidden="true" />
                    <span>Delete</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
