"use client";

import {
  FileText,
  Calendar,
  Columns3,
  Sparkles,
  Share2,
  Languages,
  CheckCircle2,
  Loader2,
  Menu,
} from "lucide-react";
import type { Campaign, ContentLangMode, UiLang } from "@/types/campaign";
import { t } from "@/lib/i18n";

export type WorkspaceTab = "doc" | "calendar" | "kanban";

interface TopBarProps {
  campaign: Campaign;
  activeTab: WorkspaceTab;
  uiLang: UiLang;
  saving: boolean;
  onChangeTab: (tab: WorkspaceTab) => void;
  onToggleUiLang: () => void;
  onUpdateCampaign: (patch: Partial<Campaign>) => void;
  onOpenAi: () => void;
  onOpenShare: () => void;
  onToggleMobileSidebar: () => void;
}

export function TopBar({
  campaign,
  activeTab,
  uiLang,
  saving,
  onChangeTab,
  onToggleUiLang,
  onUpdateCampaign,
  onOpenAi,
  onOpenShare,
  onToggleMobileSidebar,
}: TopBarProps) {
  const copy = t(uiLang);

  return (
    <header className="border-b border-white/60 bg-white/50 backdrop-blur-xl">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <button
            onClick={onToggleMobileSidebar}
            className="rounded-lg border border-white/70 bg-white/60 p-2 text-sky-800 transition hover:bg-white lg:hidden"
            aria-label="Toggle sidebar"
          >
            <Menu className="h-4 w-4" />
          </button>

          <div className="min-w-0 flex-1">
            <input
              value={campaign.title}
              onChange={(e) => onUpdateCampaign({ title: e.target.value })}
              className="w-full truncate bg-transparent text-base font-semibold tracking-tight text-sky-950 outline-none transition focus:text-sky-600 sm:text-lg"
              placeholder="Untitled Campaign"
            />
            <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-sky-700/70">
              <input
                value={campaign.clientName}
                onChange={(e) => onUpdateCampaign({ clientName: e.target.value })}
                className="w-32 bg-transparent font-mono text-sky-700/70 outline-none focus:text-sky-900"
                placeholder="Client name"
              />
              <span>·</span>
              <input
                value={campaign.folder}
                onChange={(e) => onUpdateCampaign({ folder: e.target.value })}
                className="w-32 bg-transparent font-mono text-sky-700/70 outline-none focus:text-sky-900"
                placeholder="Folder"
              />
              <span>·</span>
              <span className="inline-flex items-center gap-1 font-mono text-[10px]">
                {saving ? (
                  <>
                    <Loader2 className="h-3 w-3 animate-spin text-amber-500" />
                    {copy.saving}
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-3 w-3 text-sky-600" />
                    {copy.saved}
                  </>
                )}
              </span>
            </div>
          </div>
        </div>

        {/* Right controls */}
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={campaign.languageMode}
            onChange={(e) =>
              onUpdateCampaign({ languageMode: e.target.value as ContentLangMode })
            }
            className="rounded-lg border border-white/70 bg-white/70 px-2.5 py-1.5 font-mono text-xs text-sky-900 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-200/60"
            title="AI Output Language"
          >
            <option value="bilingual">EN + አማርኛ</option>
            <option value="am">አማርኛ Only</option>
            <option value="en">English Only</option>
          </select>

          <button
            onClick={onToggleUiLang}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/70 bg-white/70 px-2.5 py-1.5 text-xs text-sky-800 transition hover:border-sky-300 hover:bg-white"
            title="Switch Interface Language"
          >
            <Languages className="h-3.5 w-3.5 text-sky-600" />
            {uiLang === "en" ? "አማርኛ UI" : "English UI"}
          </button>

          <button
            onClick={onOpenShare}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/70 bg-white/70 px-3 py-1.5 text-xs font-medium text-sky-800 transition hover:border-sky-300 hover:bg-white"
          >
            <Share2 className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{copy.shareExport}</span>
          </button>

          <button
            onClick={onOpenAi}
            className="brand-gradient inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-white shadow-lg shadow-sky-500/25 transition hover:shadow-sky-500/40"
          >
            <Sparkles className="h-3.5 w-3.5" />
            {copy.aiStrategist}
          </button>
        </div>
      </div>

      {/* View Switcher Tabs */}
      <div className="flex items-center gap-1 px-4 pb-2 sm:px-6">
        {(
          [
            { id: "doc", label: copy.docView, icon: FileText },
            { id: "calendar", label: copy.calendarView, icon: Calendar },
            { id: "kanban", label: copy.kanbanView, icon: Columns3 },
          ] as const
        ).map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              onClick={() => onChangeTab(id)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                active
                  ? "bg-sky-500/15 text-sky-800 ring-1 ring-sky-400/40"
                  : "text-sky-700/70 hover:bg-white/60 hover:text-sky-900"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          );
        })}
      </div>
    </header>
  );
}
