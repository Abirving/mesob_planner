"use client";

import { useState } from "react";
import {
  Plus,
  Search,
  Star,
  Folder,
  Copy,
  Trash2,
  Sparkles,
  Cloud,
  HardDrive,
} from "lucide-react";
import type { Campaign, UiLang } from "@/types/campaign";
import { t } from "@/lib/i18n";

interface SidebarProps {
  campaigns: Campaign[];
  activeId: string | null;
  lang: UiLang;
  storageMode: "cloud" | "local";
  onSelect: (id: string) => void;
  onCreate: () => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
  onToggleFavorite: (id: string) => void;
}

export function Sidebar({
  campaigns,
  activeId,
  lang,
  storageMode,
  onSelect,
  onCreate,
  onDuplicate,
  onDelete,
  onToggleFavorite,
}: SidebarProps) {
  const [query, setQuery] = useState("");
  const copy = t(lang);

  const filtered = campaigns.filter((c) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      c.title.toLowerCase().includes(q) ||
      c.clientName.toLowerCase().includes(q) ||
      c.folder.toLowerCase().includes(q)
    );
  });

  const favorites = filtered.filter((c) => c.isFavorite);
  const folders = Array.from(new Set(filtered.map((c) => c.folder || "General")));

  return (
    <aside className="flex h-full w-72 shrink-0 flex-col border-r border-white/60 bg-white/55 backdrop-blur-2xl">
      {/* Brand header */}
      <div className="flex items-center justify-between border-b border-white/60 px-4 py-4">
        <div className="flex items-center gap-2.5">
          <div className="brand-gradient flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-md shadow-sky-500/30">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <div className="text-sm font-semibold tracking-tight text-sky-950">
              {copy.appName}
            </div>
            <div className="font-mono text-[10px] uppercase tracking-wider text-sky-600/80">
              {copy.tagline}
            </div>
          </div>
        </div>
      </div>

      {/* New button + search */}
      <div className="space-y-2.5 p-3">
        <button
          onClick={onCreate}
          className="brand-gradient flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold text-white shadow-lg shadow-sky-500/25 transition hover:shadow-sky-500/40"
        >
          <Plus className="h-4 w-4" />
          {copy.newCampaign}
        </button>

        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-sky-600/50" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={copy.searchPlaceholder}
            className="w-full rounded-lg border border-white/70 bg-white/70 py-1.5 pl-8 pr-3 text-xs text-sky-950 placeholder-sky-700/40 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-200/60"
          />
        </div>
      </div>

      {/* Scrollable tree */}
      <div className="flex-1 space-y-5 overflow-y-auto px-2 pb-4">
        {favorites.length > 0 && (
          <div>
            <div className="mb-1.5 px-2 font-mono text-[10px] uppercase tracking-wider text-sky-700/60">
              {copy.favorites}
            </div>
            <div className="space-y-0.5">
              {favorites.map((c) => (
                <SidebarItem
                  key={`fav-${c.id}`}
                  campaign={c}
                  active={c.id === activeId}
                  onSelect={() => onSelect(c.id)}
                  onDuplicate={() => onDuplicate(c.id)}
                  onDelete={() => onDelete(c.id)}
                  onToggleFavorite={() => onToggleFavorite(c.id)}
                />
              ))}
            </div>
          </div>
        )}

        {folders.map((folder) => {
          const items = filtered.filter((c) => (c.folder || "General") === folder);
          return (
            <div key={folder}>
              <div className="mb-1.5 flex items-center gap-1.5 px-2 font-mono text-[10px] uppercase tracking-wider text-sky-700/60">
                <Folder className="h-3 w-3" />
                <span className="truncate">{folder}</span>
              </div>
              <div className="space-y-0.5">
                {items.map((c) => (
                  <SidebarItem
                    key={c.id}
                    campaign={c}
                    active={c.id === activeId}
                    onSelect={() => onSelect(c.id)}
                    onDuplicate={() => onDuplicate(c.id)}
                    onDelete={() => onDelete(c.id)}
                    onToggleFavorite={() => onToggleFavorite(c.id)}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer sync badge */}
      <div className="border-t border-white/60 px-4 py-3">
        <div className="flex items-center justify-between text-[11px] text-sky-800/70">
          <span className="flex items-center gap-1.5 font-mono">
            {storageMode === "cloud" ? (
              <>
                <Cloud className="h-3.5 w-3.5 text-sky-600" />
                {copy.cloudMode}
              </>
            ) : (
              <>
                <HardDrive className="h-3.5 w-3.5 text-amber-500" />
                {copy.localMode}
              </>
            )}
          </span>
          <span className="font-mono text-[10px] text-sky-700/50">
            {campaigns.length} saved
          </span>
        </div>
      </div>
    </aside>
  );
}

function SidebarItem({
  campaign,
  active,
  onSelect,
  onDuplicate,
  onDelete,
  onToggleFavorite,
}: {
  campaign: Campaign;
  active: boolean;
  onSelect: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onToggleFavorite: () => void;
}) {
  return (
    <div
      onClick={onSelect}
      className={`group flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-xs transition ${
        active
          ? "bg-sky-500/15 text-sky-900 ring-1 ring-sky-400/40"
          : "text-sky-900/80 hover:bg-white/60"
      }`}
    >
      <div className="min-w-0 flex-1 pr-2">
        <div className="truncate font-medium">{campaign.title || "Untitled"}</div>
        <div className="truncate text-[10px] text-sky-700/50">{campaign.clientName}</div>
      </div>
      <div
        className="flex shrink-0 items-center gap-1 opacity-0 transition group-hover:opacity-100"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          title="Favorite"
          onClick={onToggleFavorite}
          className="rounded p-1 text-sky-700/60 hover:bg-sky-100 hover:text-amber-500"
        >
          <Star
            className={`h-3 w-3 ${campaign.isFavorite ? "fill-amber-400 text-amber-400" : ""}`}
          />
        </button>
        <button
          title="Duplicate"
          onClick={onDuplicate}
          className="rounded p-1 text-sky-700/60 hover:bg-sky-100 hover:text-sky-900"
        >
          <Copy className="h-3 w-3" />
        </button>
        <button
          title="Delete"
          onClick={onDelete}
          className="rounded p-1 text-sky-700/60 hover:bg-rose-100 hover:text-rose-500"
        >
          <Trash2 className="h-3 w-3" />
        </button>
      </div>
    </div>
  );
}
