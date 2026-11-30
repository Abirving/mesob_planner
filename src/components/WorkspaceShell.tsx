"use client";

import { useEffect, useRef, useState } from "react";
import type { Campaign, UiLang } from "@/types/campaign";
import {
  createCampaignRecord,
  deleteCampaignRecord,
  fetchCampaigns,
  persistCampaign,
} from "@/lib/storage";
import { createStarterCampaigns } from "@/lib/starter-data";
import { Sidebar } from "@/components/Sidebar";
import { TopBar, type WorkspaceTab } from "@/components/TopBar";
import { NotionBlockEditor } from "@/components/NotionBlockEditor";
import { ContentCalendarView } from "@/components/ContentCalendarView";
import { KanbanBoardView } from "@/components/KanbanBoardView";
import { AiStrategistDrawer } from "@/components/AiStrategistDrawer";
import { ShareExportModal } from "@/components/ShareExportModal";
import { t } from "@/lib/i18n";

export function WorkspaceShell() {
  const [campaigns, setCampaigns] = useState<Campaign[]>(() => createStarterCampaigns());
  const [activeId, setActiveId] = useState<string | null>(campaigns[0]?.id || null);
  const [storageMode, setStorageMode] = useState<"cloud" | "local">("local");
  const [uiLang, setUiLang] = useState<UiLang>("en");
  const [activeTab, setActiveTab] = useState<WorkspaceTab>("doc");
  const [saving, setSaving] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let mounted = true;
    fetchCampaigns().then(({ campaigns: loaded, mode }) => {
      if (!mounted) return;
      setCampaigns(loaded);
      setActiveId((prev) => (loaded.some((c) => c.id === prev) ? prev : loaded[0]?.id || null));
      setStorageMode(mode);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const activeCampaign = campaigns.find((c) => c.id === activeId) || null;

  const scheduleSave = (updated: Campaign) => {
    setSaving(true);
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(async () => {
      const mode = await persistCampaign(updated);
      setStorageMode(mode);
      setSaving(false);
    }, 450);
  };

  const updateActiveCampaign = (patch: Partial<Campaign>) => {
    if (!activeCampaign) return;
    const updated: Campaign = {
      ...activeCampaign,
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    setCampaigns((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    scheduleSave(updated);
  };

  const handleCreate = async () => {
    const now = new Date().toISOString();
    const id =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `camp-${Date.now()}`;
    const created: Campaign = {
      id,
      title: uiLang === "am" ? "አዲስ ዘመቻ" : "Untitled Campaign",
      clientName: "Personal",
      folder: "Active Campaigns",
      status: "draft",
      languageMode: "bilingual",
      goal: "",
      audience: "",
      platforms: ["TikTok", "Instagram", "Telegram"],
      isFavorite: false,
      isPublic: false,
      shareSlug: `camp-${Date.now().toString(36)}`,
      blocks: [
        { id: `b-${Date.now()}`, type: "h1", content: "Campaign Brief / የዘመቻ እቅድ" },
        { id: `b-${Date.now() + 1}`, type: "paragraph", content: "" },
      ],
      posts: [],
      aiHistory: [
        {
          id: `m-${Date.now()}`,
          role: "assistant",
          content:
            "Selam! Tell me about the brand, goal, audience, and platforms you want to plan for—in English or አማርኛ.",
          timestamp: now,
        },
      ],
      createdAt: now,
      updatedAt: now,
    };
    setCampaigns((prev) => [created, ...prev]);
    setActiveId(created.id);
    setMobileSidebarOpen(false);
    const mode = await createCampaignRecord(created);
    setStorageMode(mode);
  };

  const handleDuplicate = async (id: string) => {
    const src = campaigns.find((c) => c.id === id);
    if (!src) return;
    const copyId =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `camp-${Date.now()}`;
    const dup: Campaign = {
      ...src,
      id: copyId,
      title: `${src.title} (Copy)`,
      shareSlug: `${src.shareSlug || "camp"}-${Date.now().toString(36)}`,
      updatedAt: new Date().toISOString(),
    };
    setCampaigns((prev) => [dup, ...prev]);
    setActiveId(dup.id);
    await createCampaignRecord(dup);
  };

  const handleDelete = async (id: string) => {
    const remaining = campaigns.filter((c) => c.id !== id);
    setCampaigns(remaining);
    if (activeId === id) {
      setActiveId(remaining[0]?.id || null);
    }
    await deleteCampaignRecord(id);
  };

  const handleToggleFavorite = (id: string) => {
    const target = campaigns.find((c) => c.id === id);
    if (!target) return;
    const updated = { ...target, isFavorite: !target.isFavorite };
    setCampaigns((prev) => prev.map((c) => (c.id === id ? updated : c)));
    scheduleSave(updated);
  };

  return (
    <div className="flex h-screen overflow-hidden text-sky-950">
      {/* Desktop sidebar */}
      <div className="hidden lg:block">
        <Sidebar
          campaigns={campaigns}
          activeId={activeId}
          lang={uiLang}
          storageMode={storageMode}
          onSelect={(id) => setActiveId(id)}
          onCreate={handleCreate}
          onDuplicate={handleDuplicate}
          onDelete={handleDelete}
          onToggleFavorite={handleToggleFavorite}
        />
      </div>

      {/* Mobile sidebar drawer */}
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 z-40 flex bg-sky-950/25 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileSidebarOpen(false)}
        >
          <div onClick={(e) => e.stopPropagation()}>
            <Sidebar
              campaigns={campaigns}
              activeId={activeId}
              lang={uiLang}
              storageMode={storageMode}
              onSelect={(id) => {
                setActiveId(id);
                setMobileSidebarOpen(false);
              }}
              onCreate={handleCreate}
              onDuplicate={handleDuplicate}
              onDelete={handleDelete}
              onToggleFavorite={handleToggleFavorite}
            />
          </div>
        </div>
      )}

      {/* Main workspace */}
      <main className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {activeCampaign ? (
          <>
            <TopBar
              campaign={activeCampaign}
              activeTab={activeTab}
              uiLang={uiLang}
              saving={saving}
              onChangeTab={setActiveTab}
              onToggleUiLang={() => setUiLang((l) => (l === "en" ? "am" : "en"))}
              onUpdateCampaign={updateActiveCampaign}
              onOpenAi={() => setAiOpen(true)}
              onOpenShare={() => setShareOpen(true)}
              onToggleMobileSidebar={() => setMobileSidebarOpen((v) => !v)}
            />

            <div className="flex-1 overflow-y-auto">
              {activeTab === "doc" && (
                <NotionBlockEditor
                  blocks={activeCampaign.blocks}
                  goal={activeCampaign.goal}
                  audience={activeCampaign.audience}
                  lang={uiLang}
                  onChangeBlocks={(blocks) => updateActiveCampaign({ blocks })}
                  onUpdateMeta={(patch) => updateActiveCampaign(patch)}
                />
              )}
              {activeTab === "calendar" && (
                <ContentCalendarView
                  posts={activeCampaign.posts}
                  lang={uiLang}
                  onChangePosts={(posts) => updateActiveCampaign({ posts })}
                />
              )}
              {activeTab === "kanban" && (
                <KanbanBoardView
                  posts={activeCampaign.posts}
                  lang={uiLang}
                  onChangePosts={(posts) => updateActiveCampaign({ posts })}
                />
              )}
            </div>

            <AiStrategistDrawer
              open={aiOpen}
              campaign={activeCampaign}
              lang={uiLang}
              onClose={() => setAiOpen(false)}
              onUpdateCampaign={updateActiveCampaign}
            />

            <ShareExportModal
              open={shareOpen}
              campaign={activeCampaign}
              lang={uiLang}
              onClose={() => setShareOpen(false)}
              onTogglePublic={() =>
                updateActiveCampaign({ isPublic: !activeCampaign.isPublic })
              }
            />
          </>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
            <p className="text-sm text-sky-800/70">{t(uiLang).emptyState}</p>
            <button
              onClick={handleCreate}
              className="brand-gradient rounded-xl px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-sky-500/25 transition hover:shadow-sky-500/40"
            >
              {t(uiLang).newCampaign}
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
