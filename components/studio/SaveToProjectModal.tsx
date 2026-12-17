"use client";

import { FolderPlus, X } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import type { ProjectSummary } from "../projects/ProjectsGallery.tsx";

export function SaveToProjectModal({
  assetId,
  onClose,
}: {
  assetId: string;
  onClose: () => void;
}) {
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [newName, setNewName] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/projects")
      .then((res) => res.json())
      .then((data: { ok: boolean; projects?: ProjectSummary[] }) => {
        if (active && data.ok) {
          setProjects(data.projects ?? []);
        }
      })
      .catch(() => {
        toast.error("Could not load projects.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function saveToExisting(projectId: string) {
    if (saving) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/projects/${projectId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ assetId }),
      });
      const data = (await res.json()) as { ok: boolean; message?: string };
      if (!res.ok || !data.ok) {
        toast.error(data.message ?? "Could not save to project.");
        return;
      }
      toast.success("Project saved.");
      onClose();
    } catch {
      toast.error("Could not save to project.");
    } finally {
      setSaving(false);
    }
  }

  async function createAndSave(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed || saving) return;
    setSaving(true);
    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: trimmed, assetId }),
      });
      const data = (await res.json()) as { ok: boolean; message?: string };
      if (!res.ok || !data.ok) {
        toast.error(data.message ?? "Could not save to project.");
        return;
      }
      toast.success("Project saved.");
      onClose();
    } catch {
      toast.error("Could not save to project.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Save to private project"
      className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
    >
      <div className="w-full max-w-md rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] overflow-hidden">
        <header className="h-14 px-5 border-b border-[var(--border-subtle)] flex items-center justify-between">
          <h2 className="text-sm font-medium">Save to private project</h2>
          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            className="h-8 w-8 rounded-lg border border-[var(--border-subtle)] inline-flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </header>

        <div className="p-5 space-y-5">
          <form onSubmit={createAndSave} className="flex gap-2">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="New project name..."
              maxLength={80}
              className="flex-1 h-10 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-sidebar)] px-3 text-sm focus:outline-none focus:border-[var(--accent-brand)]"
            />
            <button
              type="submit"
              disabled={!newName.trim() || saving}
              className="h-10 px-3.5 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] text-xs font-medium inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
            >
              <FolderPlus size={14} aria-hidden="true" />
              <span>Create &amp; Save</span>
            </button>
          </form>

          <div className="space-y-2">
            <p className="text-xs font-medium text-[var(--text-secondary)] uppercase tracking-wider">
              Existing projects
            </p>
            {loading ? (
              <p className="text-xs text-[var(--text-secondary)]">Loading...</p>
            ) : projects.length === 0 ? (
              <p className="text-xs text-[var(--text-secondary)]">
                No existing projects yet.
              </p>
            ) : (
              <ul className="space-y-1.5 max-h-48 overflow-y-auto">
                {projects.map((p) => (
                  <li key={p.id}>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => void saveToExisting(p.id)}
                      className="w-full h-10 px-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-sidebar)] hover:border-[var(--accent-brand)] text-sm flex items-center justify-between cursor-pointer"
                    >
                      <span className="truncate">{p.name}</span>
                      <span className="text-xs text-[var(--text-secondary)]">
                        {p.itemCount}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
