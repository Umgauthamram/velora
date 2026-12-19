"use client";

import {
  FolderKanban,
  LayoutTemplate,
  Menu,
  MessageSquareDot,
  MoreVertical,
  PanelLeftClose,
  Paperclip,
  Pencil,
  Pin,
  Plus,
  Send,
  Settings,
  Share2,
  Shield,
  Sparkles,
  Trash2,
  Wand2,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import type { LoadedConversationThread } from "../../lib/conversations/history.ts";
import { deriveConversationTitle } from "../../lib/conversations/title.ts";
import type { GenerationSnapshot } from "../../lib/generations/runner.ts";
import { findSkillPreset, SKILL_PRESETS } from "../../lib/skills/presets.ts";
import { CustomSelect } from "../ui/CustomSelect.tsx";
import { StatusBadge } from "../ui/StatusBadge.tsx";
import { VeloraLogo } from "../ui/VeloraLogo.tsx";
import { GenerationProgressCard } from "./GenerationProgressCard.tsx";
import { ImageCompareModal } from "./ImageCompareModal.tsx";
import { SaveToProjectModal } from "./SaveToProjectModal.tsx";

export interface StudioUserSummary {
  id: string;
  email: string;
  displayName: string | null;
  role: "user" | "admin" | "super_admin";
  imageTickets: number;
  videoTickets: number;
}

export interface StudioConversationSummary {
  id: string;
  title: string;
  updatedAt: string;
}

interface ThreadMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  skill: string;
  attachmentName?: string;
  generation?: GenerationSnapshot;
}

const STARTERS = [
  {
    title: "Product photograph",
    description: "Matte black perfume bottle on pale stone in soft morning light",
    prompt:
      "Create one photo of a matte black perfume bottle on pale stone in soft morning light.",
    skill: "Product Photography",
  },
  {
    title: "Warm lighting study",
    description: "Ceramic pour-over kettle beside linen in golden hour light",
    prompt:
      "Create one editorial photo of a matte ceramic pour-over kettle on warm oak in golden hour light.",
    skill: "Cinematic Director",
  },
  {
    title: "Minimalist packaging",
    description: "Frosted glass serum dropper with crisp studio shadows",
    prompt:
      "Create one clean studio photo of a frosted glass serum bottle on brushed travertine.",
    skill: "Background Editor",
  },
  {
    title: "Botanical still life",
    description: "Olive branch and amber apothecary jar on plaster",
    prompt:
      "Create one natural-light still life of an amber glass jar beside an olive branch on textured plaster.",
    skill: "Commercial Creator",
  },
] as const;

const SKILLS = SKILL_PRESETS.map((s) => s.name);

export function StudioWorkspace({
  user,
  budget,
  initialConversation,
  initialSkillId,
  recentConversations,
}: {
  user: StudioUserSummary;
  budget: { videoEnabled: boolean; videoDisabledReason: string | null };
  initialConversation: LoadedConversationThread | null;
  initialSkillId?: string;
  recentConversations: StudioConversationSummary[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const effectiveSkillId = searchParams.get("skill") ?? initialSkillId;
  const initialPreset = effectiveSkillId
    ? findSkillPreset(effectiveSkillId)
    : undefined;
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [chatTitle, setChatTitle] = useState(
    initialConversation?.title ?? ""
  );
  const [activeConversationId, setActiveConversationId] = useState<
    string | undefined
  >(initialConversation?.id);
  const [messages, setMessages] = useState<ThreadMessage[]>(
    initialConversation
      ? initialConversation.items.map((item) => ({
          id: item.id,
          role: item.role,
          content: item.content,
          skill: "Product Photography",
          generation: item.generation,
        }))
      : []
  );
  const [draft, setDraft] = useState(initialPreset?.templatePrompt ?? "");
  const [selectedSkill, setSelectedSkill] = useState<string>(
    initialPreset?.name ?? SKILLS[0]
  );
  const [attachment, setAttachment] = useState<{
    name: string;
    previewUrl: string;
    assetId?: string;
    uploading?: boolean;
  } | null>(null);
  const [editingSource, setEditingSource] = useState<{
    assetId: string;
    previewUrl: string;
    mode: "image" | "video";
  } | null>(null);
  const [comparingSnapshot, setComparingSnapshot] =
    useState<GenerationSnapshot | null>(null);
  const [savingAssetId, setSavingAssetId] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [streamDisconnectedId, setStreamDisconnectedId] = useState<
    string | null
  >(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [pinnedIds, setPinnedIds] = useState<string[]>([]);
  const [unreadIds, setUnreadIds] = useState<string[]>([]);
  const [deletedIds, setDeletedIds] = useState<string[]>([]);
  const [renamedTitles, setRenamedTitles] = useState<Record<string, string>>(
    {}
  );
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const threadContainerRef = useRef<HTMLDivElement | null>(null);
  const activeStreamRef = useRef<EventSource | null>(null);
  const reconnectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isAdmin = user.role === "admin" || user.role === "super_admin";
  const canSend = draft.trim().length > 0 && !sending;

  useEffect(() => {
    if (!openMenuId) return;
    function handleCloseMenu() {
      setOpenMenuId(null);
    }
    window.addEventListener("click", handleCloseMenu);
    return () => window.removeEventListener("click", handleCloseMenu);
  }, [openMenuId]);

  const sortedConversations = recentConversations
    .filter((c) => !deletedIds.includes(c.id))
    .map((c) => ({
      ...c,
      title: renamedTitles[c.id] ?? c.title,
    }))
    .sort((a, b) => {
      const aPinned = pinnedIds.includes(a.id) ? 1 : 0;
      const bPinned = pinnedIds.includes(b.id) ? 1 : 0;
      return bPinned - aPinned;
    });

  async function handleShareConversation(convId: string) {
    const url = `${window.location.origin}/studio?chat=${convId}`;
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Conversation link copied.");
    } catch {
      toast.info(url);
    }
    setOpenMenuId(null);
  }

  function handleTogglePin(convId: string) {
    setPinnedIds((prev) =>
      prev.includes(convId) ? prev.filter((id) => id !== convId) : [...prev, convId]
    );
    setOpenMenuId(null);
  }

  function handleMarkUnread(convId: string) {
    setUnreadIds((prev) =>
      prev.includes(convId) ? prev : [...prev, convId]
    );
    setOpenMenuId(null);
  }

  async function handleSubmitRename(convId: string) {
    const trimmed = renameDraft.trim();
    if (!trimmed) {
      setRenamingId(null);
      return;
    }
    try {
      const res = await fetch(`/api/conversations/${convId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: trimmed }),
      });
      const data = (await res.json()) as { ok: boolean; title?: string; message?: string };
      if (!res.ok || !data.ok) {
        toast.error(data.message ?? "Could not rename conversation.");
        return;
      }
      setRenamedTitles((prev) => ({ ...prev, [convId]: trimmed }));
      if (activeConversationId === convId) {
        setChatTitle(trimmed);
      }
      router.refresh();
      toast.success("Conversation renamed.");
    } catch {
      toast.error("Could not rename conversation.");
    } finally {
      setRenamingId(null);
    }
  }

  async function handleDeleteConversation(convId: string) {
    setOpenMenuId(null);
    try {
      const res = await fetch(`/api/conversations/${convId}`, {
        method: "DELETE",
      });
      const data = (await res.json()) as { ok: boolean; message?: string };
      if (!res.ok || !data.ok) {
        toast.error(data.message ?? "Could not delete conversation.");
        return;
      }
      setDeletedIds((prev) => [...prev, convId]);
      if (activeConversationId === convId) {
        handleNewChat();
      }
      router.refresh();
      toast.success("Conversation deleted.");
    } catch {
      toast.error("Could not delete conversation.");
    }
  }

  useEffect(() => {
    const activeGen = initialConversation?.items.find(
      (item) =>
        item.generation &&
        (item.generation.status === "preparing" ||
          item.generation.status === "queued" ||
          item.generation.status === "generating")
    )?.generation;

    if (activeGen) {
      subscribeToGeneration(activeGen.id);
    }

    return () => {
      activeStreamRef.current?.close();
      if (reconnectTimerRef.current) {
        clearTimeout(reconnectTimerRef.current);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleSelectStarter(starter: (typeof STARTERS)[number]) {
    setDraft(starter.prompt);
    setSelectedSkill(starter.skill);
    textareaRef.current?.focus();
  }

  function handleNewChat() {
    activeStreamRef.current?.close();
    activeStreamRef.current = null;
    setActiveConversationId(undefined);
    setMessages([]);
    setChatTitle("");
    setDraft("");
    setAttachment(null);
    setMobileMenuOpen(false);
    router.replace("/studio");
    textareaRef.current?.focus();
  }

  async function handleLoadConversation(conversationId: string) {
    setMobileMenuOpen(false);
    try {
      const res = await fetch(`/api/conversations/${conversationId}`);
      const data = (await res.json()) as {
        ok: boolean;
        thread?: LoadedConversationThread;
        message?: string;
      };
      if (!res.ok || !data.ok || !data.thread) {
        toast.error(data.message ?? "Could not load conversation.");
        return;
      }
      activeStreamRef.current?.close();
      activeStreamRef.current = null;
      setActiveConversationId(data.thread.id);
      setChatTitle(data.thread.title);
      const loaded: ThreadMessage[] = data.thread.items.map((item) => ({
        id: item.id,
        role: item.role,
        content: item.content,
        skill: "Product Photo",
        generation: item.generation,
      }));
      setMessages(loaded);
      router.replace(`/studio?chat=${data.thread.id}`);

      const activeGen = loaded.find(
        (m) =>
          m.generation &&
          (m.generation.status === "preparing" ||
            m.generation.status === "queued" ||
            m.generation.status === "generating")
      )?.generation;
      if (activeGen) {
        subscribeToGeneration(activeGen.id);
      }
    } catch {
      toast.error("Could not load conversation.");
    }
  }

  function replaceGenerationSnapshot(snapshot: GenerationSnapshot) {
    setMessages((prev) =>
      prev.map((m) =>
        m.generation?.id === snapshot.id ? { ...m, generation: snapshot } : m
      )
    );
  }

  function subscribeToGeneration(generationId: string, retryCount = 0) {
    activeStreamRef.current?.close();
    if (reconnectTimerRef.current) {
      clearTimeout(reconnectTimerRef.current);
      reconnectTimerRef.current = null;
    }
    setStreamDisconnectedId(null);

    const es = new EventSource(`/api/generations/${generationId}/stream`);
    activeStreamRef.current = es;

    es.addEventListener("snapshot", (event) => {
      const snapshot = JSON.parse(
        (event as MessageEvent<string>).data
      ) as GenerationSnapshot;
      replaceGenerationSnapshot(snapshot);
      setStreamDisconnectedId(null);

      if (
        snapshot.status === "completed" ||
        snapshot.status === "failed" ||
        snapshot.status === "cancelled" ||
        snapshot.status === "awaiting_input"
      ) {
        es.close();
        if (activeStreamRef.current === es) {
          activeStreamRef.current = null;
        }
        router.refresh();
      }
    });

    es.addEventListener("error", () => {
      es.close();
      if (activeStreamRef.current === es) {
        activeStreamRef.current = null;
      }
      if (retryCount < 3) {
        const delayMs = 1500 * (retryCount + 1);
        reconnectTimerRef.current = setTimeout(() => {
          subscribeToGeneration(generationId, retryCount + 1);
        }, delayMs);
      } else {
        setStreamDisconnectedId(generationId);
      }
    });
  }

  async function handleRespondToQuestion(
    generationId: string,
    decision: "approve" | "decline",
    answer?: string
  ) {
    const res = await fetch(`/api/generations/${generationId}/respond`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ decision, answer }),
    });
    const data = (await res.json()) as {
      ok: boolean;
      snapshot?: GenerationSnapshot;
      message?: string;
    };
    if (!data.ok || !data.snapshot) {
      toast.error(data.message ?? "Could not send response.");
      return;
    }
    replaceGenerationSnapshot(data.snapshot);
    if (
      data.snapshot.status === "preparing" ||
      data.snapshot.status === "queued" ||
      data.snapshot.status === "generating"
    ) {
      subscribeToGeneration(generationId);
    }
  }

  async function handleAttachmentChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      toast.error("Choose a JPEG, PNG or WebP up to 4 MB.");
      e.target.value = "";
      return;
    }

    if (file.size > 4 * 1024 * 1024) {
      toast.error("This file is too large. Choose a file up to 4 MB.");
      e.target.value = "";
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    setAttachment({ name: file.name, previewUrl, uploading: true });

    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/uploads", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json()) as {
        ok: boolean;
        asset?: { id: string; previewUrl: string };
        message?: string;
      };

      if (!res.ok || !data.ok || !data.asset) {
        toast.error(data.message ?? "Upload failed. Replace or remove file.");
        setAttachment({ name: file.name, previewUrl, uploading: false });
        return;
      }

      setAttachment({
        name: file.name,
        previewUrl,
        assetId: data.asset.id,
        uploading: false,
      });
    } catch {
      toast.error("Upload failed. Replace or remove file.");
      setAttachment({ name: file.name, previewUrl, uploading: false });
    }
  }

  async function handleSubmit() {
    const trimmed = draft.trim();
    if (!trimmed || sending) return;

    const skillPreset = findSkillPreset(selectedSkill);
    const intendedMediaType: "image" | "video" =
      editingSource?.mode === "video" || skillPreset?.mediaType === "video"
        ? "video"
        : "image";

    if (intendedMediaType === "video" && !budget.videoEnabled) {
      toast.error(
        budget.videoDisabledReason ??
          "Video generation is disabled until a video budget is approved."
      );
      return;
    }

    setSending(true);
    const submissionId = crypto.randomUUID();

    try {
      const res = await fetch("/api/generations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: trimmed,
          skill: selectedSkill,
          conversationId: activeConversationId,
          clientSubmissionId: submissionId,
          mediaType: intendedMediaType,
          sourceAssetId: editingSource?.assetId ?? attachment?.assetId,
        }),
      });

      const data = (await res.json()) as {
        ok: boolean;
        conversationId?: string;
        messageId?: string;
        snapshot?: GenerationSnapshot;
        message?: string;
      };

      if (!res.ok || !data.ok || !data.snapshot) {
        toast.error(
          data.message ?? "Could not start generation. Your draft is safe."
        );
        return;
      }

      if (data.conversationId) {
        setActiveConversationId(data.conversationId);
        router.replace(`/studio?chat=${data.conversationId}`);
      }

      const userMessage: ThreadMessage = {
        id: data.messageId ?? crypto.randomUUID(),
        role: "user",
        content: trimmed,
        skill: selectedSkill,
        attachmentName: attachment?.name,
      };

      const progressMessage: ThreadMessage = {
        id: `gen:${data.snapshot.id}`,
        role: "assistant",
        content: "",
        skill: selectedSkill,
        generation: data.snapshot,
      };

      setMessages((prev) => [...prev, userMessage, progressMessage]);
      if (!chatTitle) {
        setChatTitle(deriveConversationTitle(trimmed));
      }
      setDraft("");
      setAttachment(null);
      setEditingSource(null);
      subscribeToGeneration(data.snapshot.id);
    } catch {
      // Preserve draft and attachment if submission fails.
      toast.error("Could not send request. Your draft has been kept.");
    } finally {
      setSending(false);
    }
  }

  const sidebarContent = (
    <div
      className={`flex flex-col h-full bg-[#E5E7EB]/95 dark:bg-[#1B1F22]/95 shadow-xl backdrop-blur-md transition-all duration-300 ease-out ${
        sidebarCollapsed ? "rounded-none" : "rounded-2xl"
      }`}
    >
      <div
        className={`h-[60px] px-3.5 flex items-center ${
          sidebarCollapsed ? "justify-center" : "justify-between"
        }`}
      >
        {sidebarCollapsed ? (
          <button
            type="button"
            aria-label="Expand sidebar"
            title="Expand sidebar"
            onClick={() => setSidebarCollapsed(false)}
            className="h-9 w-9 inline-flex items-center justify-center rounded-lg hover:bg-[var(--bg-card)] transition-colors cursor-pointer"
          >
            <VeloraLogo size={24} />
          </button>
        ) : (
          <>
            <Link
              href="/"
              className="flex items-center gap-2.5 text-[var(--text-primary)] font-medium tracking-tight overflow-hidden"
            >
              <VeloraLogo size={24} />
              <span>Velora</span>
            </Link>

            <button
              type="button"
              aria-label="Collapse sidebar"
              onClick={() => setSidebarCollapsed(true)}
              className="hidden md:inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card)] transition-colors cursor-pointer"
            >
              <PanelLeftClose size={18} aria-hidden="true" />
            </button>
          </>
        )}

        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={() => setMobileMenuOpen(false)}
          className="md:hidden inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>

      <div className="px-2.5 pt-1 pb-2 space-y-1">
        <nav aria-label="Studio navigation" className="space-y-1">
          <Link
            href="/studio"
            onClick={() => setMobileMenuOpen(false)}
            className={`h-10 px-3.5 rounded-full text-sm flex items-center gap-2.5 transition-colors ${
              pathname === "/studio"
                ? "bg-zinc-300/80 dark:bg-[#2A3033] text-[var(--text-primary)] font-medium"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-zinc-300/40 dark:hover:bg-white/5"
            }`}
          >
            <Sparkles size={18} aria-hidden="true" />
            {!sidebarCollapsed ? <span>Studio</span> : null}
          </Link>

          <Link
            href="/campaign"
            onClick={() => setMobileMenuOpen(false)}
            className={`h-10 px-3.5 rounded-full text-sm flex items-center gap-2.5 transition-colors ${
              pathname.startsWith("/campaign")
                ? "bg-zinc-300/80 dark:bg-[#2A3033] text-[var(--text-primary)] font-medium"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-zinc-300/40 dark:hover:bg-white/5"
            }`}
          >
            <LayoutTemplate size={18} aria-hidden="true" />
            {!sidebarCollapsed ? <span>Campaign</span> : null}
          </Link>

          <Link
            href="/projects"
            onClick={() => setMobileMenuOpen(false)}
            className={`h-10 px-3.5 rounded-full text-sm flex items-center gap-2.5 transition-colors ${
              pathname.startsWith("/projects")
                ? "bg-zinc-300/80 dark:bg-[#2A3033] text-[var(--text-primary)] font-medium"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-zinc-300/40 dark:hover:bg-white/5"
            }`}
          >
            <FolderKanban size={18} aria-hidden="true" />
            {!sidebarCollapsed ? <span>Projects</span> : null}
          </Link>

          <Link
            href="/skills"
            onClick={() => setMobileMenuOpen(false)}
            className={`h-10 px-3.5 rounded-full text-sm flex items-center gap-2.5 transition-colors ${
              pathname.startsWith("/skills")
                ? "bg-zinc-300/80 dark:bg-[#2A3033] text-[var(--text-primary)] font-medium"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-zinc-300/40 dark:hover:bg-white/5"
            }`}
          >
            <Wand2 size={18} aria-hidden="true" />
            {!sidebarCollapsed ? <span>Skills</span> : null}
          </Link>

          <Link
            href="/settings"
            onClick={() => setMobileMenuOpen(false)}
            className={`h-10 px-3.5 rounded-full text-sm flex items-center gap-2.5 transition-colors ${
              pathname.startsWith("/settings")
                ? "bg-zinc-300/80 dark:bg-[#2A3033] text-[var(--text-primary)] font-medium"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-zinc-300/40 dark:hover:bg-white/5"
            }`}
          >
            <Settings size={18} aria-hidden="true" />
            {!sidebarCollapsed ? <span>Settings</span> : null}
          </Link>

          {isAdmin ? (
            <Link
              href="/admin"
              onClick={() => setMobileMenuOpen(false)}
              className={`h-10 px-3.5 rounded-full text-sm font-medium flex items-center gap-2.5 transition-colors ${
                pathname.startsWith("/admin")
                  ? "bg-zinc-300/80 dark:bg-[#2A3033] text-[var(--accent-brand)]"
                  : "text-[var(--accent-brand)] hover:bg-zinc-300/40 dark:hover:bg-white/5"
              }`}
            >
              <Shield size={18} aria-hidden="true" />
              {!sidebarCollapsed ? <span>Admin</span> : null}
            </Link>
          ) : null}
        </nav>
      </div>

      {!sidebarCollapsed ? (
        <div className="flex-1 overflow-y-auto px-3 pt-3 pb-4 space-y-3">
          <div className="flex items-center justify-between px-1">
            <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)]">
              Recent
            </p>
            <button
              type="button"
              onClick={handleNewChat}
              className="h-8 px-3 rounded-full bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] text-xs font-medium inline-flex items-center gap-1.5 hover:opacity-90 transition-opacity cursor-pointer"
            >
              <Plus size={14} aria-hidden="true" />
              <span>New chat</span>
            </button>
          </div>
          {sortedConversations.length === 0 ? (
            <p className="px-2 text-xs text-[var(--text-secondary)]">
              No recent chats yet.
            </p>
          ) : (
            <ul className="space-y-1">
              {sortedConversations.map((conv) => {
                const isActiveChat = activeConversationId === conv.id;
                const isPinned = pinnedIds.includes(conv.id);
                const isUnread = unreadIds.includes(conv.id);
                const isRenaming = renamingId === conv.id;
                const isMenuOpen = openMenuId === conv.id;
                return (
                  <li key={conv.id} className="relative group">
                    {isRenaming ? (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          void handleSubmitRename(conv.id);
                        }}
                        className="px-2 py-1"
                      >
                        <input
                          type="text"
                          autoFocus
                          value={renameDraft}
                          onChange={(e) => setRenameDraft(e.target.value)}
                          onBlur={() => void handleSubmitRename(conv.id)}
                          onKeyDown={(e) => {
                            if (e.key === "Escape") setRenamingId(null);
                          }}
                          className="w-full h-8 rounded-lg border border-[var(--accent-brand)] bg-[var(--bg-card)] px-2.5 text-xs text-[var(--text-primary)] focus:outline-none"
                        />
                      </form>
                    ) : (
                      <div
                        className={`w-full h-9 pl-3 pr-1.5 rounded-full text-xs flex items-center justify-between gap-1 transition-colors ${
                          isActiveChat
                            ? "bg-zinc-200/80 dark:bg-[#242A2C] text-[var(--text-primary)] font-medium"
                            : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-zinc-200/40 dark:hover:bg-white/5"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setUnreadIds((prev) =>
                              prev.filter((id) => id !== conv.id)
                            );
                            void handleLoadConversation(conv.id);
                          }}
                          className="flex-1 min-w-0 text-left flex items-center gap-1.5 truncate cursor-pointer h-full"
                        >
                          {isUnread ? (
                            <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-brand)] shrink-0" />
                          ) : null}
                          {isPinned ? (
                            <Pin
                              size={11}
                              className="shrink-0 text-[var(--accent-brand)]"
                              aria-hidden="true"
                            />
                          ) : null}
                          <span className="truncate">{conv.title}</span>
                        </button>

                        <button
                          type="button"
                          aria-label="Conversation actions"
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenMenuId(isMenuOpen ? null : conv.id);
                          }}
                          className={`h-7 w-7 rounded-full inline-flex items-center justify-center shrink-0 transition-opacity cursor-pointer hover:bg-black/10 dark:hover:bg-white/10 ${
                            isMenuOpen
                              ? "opacity-100"
                              : "opacity-0 group-hover:opacity-100 focus:opacity-100"
                          }`}
                        >
                          <MoreVertical size={14} aria-hidden="true" />
                        </button>
                      </div>
                    )}

                    {isMenuOpen ? (
                      <div
                        role="menu"
                        onClick={(e) => e.stopPropagation()}
                        className="absolute right-1 top-10 z-30 w-48 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-menu)] shadow-xl p-1.5 space-y-0.5 text-xs"
                      >
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => void handleShareConversation(conv.id)}
                          className="w-full h-8 px-2.5 rounded-lg flex items-center gap-2.5 text-[var(--text-primary)] hover:bg-zinc-200/60 dark:hover:bg-white/10 cursor-pointer"
                        >
                          <Share2 size={14} aria-hidden="true" />
                          <span>Share conversation</span>
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => handleTogglePin(conv.id)}
                          className="w-full h-8 px-2.5 rounded-lg flex items-center gap-2.5 text-[var(--text-primary)] hover:bg-zinc-200/60 dark:hover:bg-white/10 cursor-pointer"
                        >
                          <Pin size={14} aria-hidden="true" />
                          <span>{isPinned ? "Unpin" : "Pin"}</span>
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setOpenMenuId(null);
                            setRenameDraft(conv.title);
                            setRenamingId(conv.id);
                          }}
                          className="w-full h-8 px-2.5 rounded-lg flex items-center gap-2.5 text-[var(--text-primary)] hover:bg-zinc-200/60 dark:hover:bg-white/10 cursor-pointer"
                        >
                          <Pencil size={14} aria-hidden="true" />
                          <span>Rename</span>
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => handleMarkUnread(conv.id)}
                          className="w-full h-8 px-2.5 rounded-lg flex items-center gap-2.5 text-[var(--text-primary)] hover:bg-zinc-200/60 dark:hover:bg-white/10 cursor-pointer"
                        >
                          <MessageSquareDot size={14} aria-hidden="true" />
                          <span>Mark as unread</span>
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => void handleDeleteConversation(conv.id)}
                          className="w-full h-8 px-2.5 rounded-lg flex items-center gap-2.5 text-red-500 hover:bg-red-500/10 cursor-pointer"
                        >
                          <Trash2 size={14} aria-hidden="true" />
                          <span>Delete</span>
                        </button>
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center pt-2">
          <button
            type="button"
            aria-label="New chat"
            title="New chat"
            onClick={handleNewChat}
            className="h-10 w-10 rounded-full bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] flex items-center justify-center hover:opacity-90 transition-opacity cursor-pointer"
          >
            <Plus size={18} aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );

  const composerBox = (
    <div className="w-full max-w-[800px] mx-auto rounded-[20px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-3 sm:p-4 space-y-3">
      {editingSource ? (
        <div className="inline-flex items-center gap-2 rounded-lg border border-[var(--accent-brand)]/50 bg-[var(--bg-sidebar)] px-2.5 py-1.5 text-xs">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={editingSource.previewUrl}
            alt="Image selected for editing"
            className="h-8 w-8 rounded object-cover"
          />
          <span className="text-[var(--text-primary)] font-medium">
            {editingSource.mode === "video"
              ? `Animating selected image · Videos left: ${user.videoTickets}`
              : "Editing selected image"}
          </span>
          <button
            type="button"
            aria-label="Cancel image edit"
            onClick={() => setEditingSource(null)}
            className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <X size={14} aria-hidden="true" />
          </button>
        </div>
      ) : null}

      {attachment ? (
        <div className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-sidebar)] px-2.5 py-1.5 text-xs">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={attachment.previewUrl}
            alt="Reference attachment preview"
            className="h-8 w-8 rounded object-cover"
          />
          <span className="max-w-[180px] truncate text-[var(--text-primary)]">
            {attachment.name}
            {attachment.uploading ? " (Uploading...)" : ""}
          </span>
          <button
            type="button"
            aria-label="Remove attachment"
            onClick={() => setAttachment(null)}
            className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <X size={14} aria-hidden="true" />
          </button>
        </div>
      ) : null}

      <textarea
        ref={textareaRef}
        rows={2}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            void handleSubmit();
          }
        }}
        placeholder="Describe an image or video to create..."
        aria-label="Prompt composer"
        className="w-full resize-none bg-transparent text-[15px] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/70 focus:outline-none focus-visible:outline-none"
      />

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[var(--border-subtle)]">
        <div className="flex items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleAttachmentChange}
            className="hidden"
          />
          <button
            type="button"
            aria-label="Attach reference image"
            onClick={() => fileInputRef.current?.click()}
            className="h-9 px-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-sidebar)] text-xs font-medium text-[var(--text-primary)] inline-flex items-center gap-1.5 hover:opacity-90 cursor-pointer"
          >
            <Paperclip size={16} aria-hidden="true" />
            <span>Attach</span>
          </button>

          <CustomSelect
            id="studio-skill-select"
            ariaLabel="Select skill preset"
            value={selectedSkill}
            direction={messages.length === 0 ? "down" : "up"}
            options={SKILLS.map((skill) => ({ value: skill, label: skill }))}
            onChange={(val) => setSelectedSkill(val)}
          />
        </div>

        <button
          type="button"
          onClick={() => void handleSubmit()}
          disabled={!canSend}
          className="h-10 px-4 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] text-sm font-medium inline-flex items-center gap-2 hover:opacity-90 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
        >
          <span>{sending ? "Sending..." : "Send"}</span>
          <Send size={16} aria-hidden="true" />
        </button>
      </div>
    </div>
  );

  return (
    <div className="relative h-dvh flex bg-[var(--bg-workspace)] text-[var(--text-primary)] overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-70 dark:opacity-45"
        style={{
          background:
            "radial-gradient(circle at 85% 80%, rgba(56, 189, 248, 0.22), transparent 52%), radial-gradient(circle at 18% 15%, rgba(0, 176, 171, 0.16), transparent 48%)",
        }}
      />

      <aside
        className={`relative z-10 hidden md:block shrink-0 transition-all duration-300 ease-out ${
          sidebarCollapsed ? "w-16 p-0" : "w-[252px] p-3 pr-0"
        }`}
      >
        {sidebarContent}
      </aside>

      {mobileMenuOpen ? (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div className="w-[240px] h-full">{sidebarContent}</div>
          <button
            type="button"
            aria-label="Close menu backdrop"
            onClick={() => setMobileMenuOpen(false)}
            className="flex-1 bg-black/50"
          />
        </div>
      ) : null}

      <div className="relative z-10 flex-1 flex flex-col min-w-0">
        <header className="h-[60px] shrink-0 px-4 sm:px-6 flex items-center justify-between gap-3 bg-transparent">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden h-9 w-9 rounded-lg border border-[var(--border-subtle)] inline-flex items-center justify-center text-[var(--text-primary)]"
            >
              <Menu size={18} aria-hidden="true" />
            </button>
            {chatTitle ? (
              <h1 className="text-sm sm:text-base font-medium truncate">
                {chatTitle}
              </h1>
            ) : null}
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <span
              title={budget.videoDisabledReason ?? undefined}
              className="hidden sm:inline-flex"
            >
              <StatusBadge
                tone="neutral"
                label={`Images: ${user.imageTickets} · Videos: ${
                  budget.videoEnabled ? user.videoTickets : "Disabled"
                }`}
              />
            </span>
          </div>
        </header>

        {messages.length === 0 ? (
          <main className="flex-1 overflow-y-auto px-4 sm:px-6 py-8 flex flex-col items-center justify-center gap-8">
            <div className="w-full max-w-[800px] space-y-6 text-center">
              <div className="space-y-2">
                <h2 className="text-2xl sm:text-3xl font-medium tracking-tight">
                  What will you create?
                </h2>
                <p className="text-sm text-[var(--text-secondary)]">
                  Pick a starter to fill the draft, or write your own prompt
                  below.
                </p>
              </div>

              {composerBox}

              <div className="grid sm:grid-cols-2 gap-3 text-left">
                {STARTERS.map((starter) => (
                  <button
                    key={starter.title}
                    type="button"
                    onClick={() => handleSelectStarter(starter)}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 transition-all duration-200 ease-out hover:scale-[1.03] hover:bg-[#E8F4F4] dark:hover:bg-[#1B2526] hover:border-[var(--accent-brand)] cursor-pointer space-y-1"
                  >
                    <p className="text-sm font-medium text-[var(--text-primary)]">
                      {starter.title}
                    </p>
                    <p className="text-xs text-[var(--text-secondary)]">
                      {starter.description}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </main>
        ) : (
          <>
            <main
              ref={threadContainerRef}
              className="flex-1 overflow-y-auto px-4 sm:px-6 py-6"
            >
              <div className="max-w-[840px] mx-auto space-y-4">
                {messages.map((msg) =>
                  msg.generation ? (
                    <GenerationProgressCard
                      key={msg.id}
                      snapshot={msg.generation}
                      videoEnabled={budget.videoEnabled}
                      videoDisabledReason={budget.videoDisabledReason}
                      onRespond={handleRespondToQuestion}
                      streamDisconnected={
                        streamDisconnectedId === msg.generation.id
                      }
                      onReconnect={(id) => subscribeToGeneration(id, 0)}
                      onEdit={(snap) => {
                        if (!snap.asset) return;
                        setEditingSource({
                          assetId: snap.asset.id,
                          previewUrl: snap.asset.previewUrl,
                          mode: "image",
                        });
                        setDraft("Make the lighting warmer and keep the subject consistent.");
                        setSelectedSkill("Cinematic Director");
                        textareaRef.current?.focus();
                      }}
                      onCompare={(snap) => setComparingSnapshot(snap)}
                      onSave={(assetId) => setSavingAssetId(assetId)}
                      onAnimate={(snap) => {
                        if (!budget.videoEnabled) {
                          toast.info(
                            budget.videoDisabledReason ??
                              "Video generation is disabled until a video budget is approved."
                          );
                          return;
                        }
                        if (user.videoTickets <= 0) {
                          toast.info("Your video allowance is used up.");
                          return;
                        }
                        if (!snap.asset) return;
                        setEditingSource({
                          assetId: snap.asset.id,
                          previewUrl: snap.asset.previewUrl,
                          mode: "video",
                        });
                        setSelectedSkill("Image to Motion");
                        setDraft(
                          "Animate with a slow, steady camera push-in and gentle light shimmer."
                        );
                        textareaRef.current?.focus();
                      }}
                    />
                  ) : (
                    <article
                      key={msg.id}
                      className={`rounded-xl border border-[var(--border-subtle)] p-4 text-[15px] leading-relaxed ${
                        msg.role === "user"
                          ? "bg-[var(--bg-card)] ml-auto max-w-[85%]"
                          : "bg-[var(--bg-sidebar)] mr-auto max-w-[90%]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 pb-1.5 text-xs text-[var(--text-secondary)]">
                        <span>{msg.role === "user" ? "You" : "Velora"}</span>
                        <span>{msg.skill}</span>
                      </div>
                      <p className="whitespace-pre-wrap">{msg.content}</p>
                      {msg.attachmentName ? (
                        <p className="pt-2 text-xs text-[var(--text-secondary)]">
                          Reference: {msg.attachmentName}
                        </p>
                      ) : null}
                    </article>
                  )
                )}
              </div>
            </main>

            <footer className="shrink-0 px-4 sm:px-6 py-3 bg-transparent">
              {composerBox}
            </footer>
          </>
        )}
      </div>
      {comparingSnapshot?.asset?.sourcePreviewUrl ? (
        <ImageCompareModal
          originalUrl={comparingSnapshot.asset.sourcePreviewUrl}
          refinedUrl={comparingSnapshot.asset.previewUrl}
          prompt={comparingSnapshot.prompt}
          onKeepChoice={(choice) => {
            toast.success(
              choice === "original"
                ? "Kept original version."
                : "Kept refined version."
            );
            setComparingSnapshot(null);
          }}
          onClose={() => setComparingSnapshot(null)}
        />
      ) : null}
      {savingAssetId ? (
        <SaveToProjectModal
          assetId={savingAssetId}
          onClose={() => setSavingAssetId(null)}
        />
      ) : null}
    </div>
  );
}
