"use client";

import { useState } from "react";
import { X, Download, Copy, Check, Globe } from "lucide-react";
import type { Campaign, UiLang } from "@/types/campaign";
import { t } from "@/lib/i18n";

interface ShareExportModalProps {
  open: boolean;
  campaign: Campaign;
  lang: UiLang;
  onClose: () => void;
  onTogglePublic: () => void;
}

export function ShareExportModal({
  open,
  campaign,
  lang,
  onClose,
  onTogglePublic,
}: ShareExportModalProps) {
  const [copied, setCopied] = useState(false);
  const copy = t(lang);

  if (!open) return null;

  const shareUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/share/${campaign.shareSlug || campaign.id}`
      : `/share/${campaign.shareSlug || campaign.id}`;

  const downloadFile = (filename: string, content: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportMarkdown = () => {
    const lines = [
      `# ${campaign.title}`,
      `**Client:** ${campaign.clientName} | **Goal:** ${campaign.goal} | **Audience:** ${campaign.audience}`,
      "",
      ...campaign.blocks.map((b) => {
        if (b.type === "h1") return `# ${b.content}`;
        if (b.type === "h2") return `## ${b.content}`;
        if (b.type === "bullet") return `- ${b.content}`;
        if (b.type === "todo") return `- [${b.checked ? "x" : " "}] ${b.content}`;
        if (b.type === "quote" || b.type === "callout") return `> ${b.content}`;
        if (b.type === "divider") return "---";
        return b.content;
      }),
      "",
      "## Content Calendar",
      ...campaign.posts.map(
        (p) =>
          `### ${p.dateLabel} — ${p.platform}: ${p.title}\n- **Hook (EN):** ${p.hookEn}\n- **Hook (AM):** ${p.hookAm}\n- **Caption (EN):** ${p.captionEn}\n- **Caption (AM):** ${p.captionAm}\n- **CTA:** ${p.cta}\n`
      ),
    ];
    downloadFile(`${campaign.shareSlug || "campaign"}.md`, lines.join("\n"), "text/markdown;charset=utf-8");
  };

  const exportCsv = () => {
    const esc = (s: string) => `"${(s || "").replace(/"/g, '""')}"`;
    const header = ["Day", "Platform", "Status", "Title", "Hook EN", "Hook AM", "Caption EN", "Caption AM", "CTA"].join(",");
    const rows = campaign.posts.map((p) =>
      [p.dateLabel, p.platform, p.status, p.title, p.hookEn, p.hookAm, p.captionEn, p.captionAm, p.cta]
        .map(esc)
        .join(",")
    );
    downloadFile(`${campaign.shareSlug || "calendar"}.csv`, "\uFEFF" + [header, ...rows].join("\n"), "text/csv;charset=utf-8");
  };

  const copyLink = async () => {
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-sky-950/25 p-4 backdrop-blur-sm">
      <div className="glass-strong w-full max-w-md rounded-2xl p-5">
        <div className="flex items-center justify-between border-b border-white/60 pb-3">
          <h3 className="text-sm font-semibold text-sky-950">{copy.shareExport}</h3>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-sky-700/60 transition hover:bg-sky-100 hover:text-sky-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          <div className="flex items-center justify-between rounded-xl border border-white/70 bg-white/60 p-3">
            <div className="flex items-center gap-2.5">
              <Globe className="h-4 w-4 text-sky-600" />
              <div className="text-xs text-sky-900">
                {campaign.isPublic ? copy.publicShareOn : copy.publicShareOff}
              </div>
            </div>
            <button
              onClick={onTogglePublic}
              className={`rounded-full px-3 py-1 font-mono text-[10px] font-semibold transition ${
                campaign.isPublic
                  ? "bg-sky-500/20 text-sky-700 ring-1 ring-sky-400/40"
                  : "bg-sky-100 text-sky-700/70"
              }`}
            >
              {campaign.isPublic ? "ON" : "OFF"}
            </button>
          </div>

          {campaign.isPublic && (
            <button
              onClick={copyLink}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-sky-300 bg-sky-50 py-2 text-xs font-medium text-sky-700 transition hover:bg-sky-100"
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied ? "Copied!" : copy.copyShareLink}
            </button>
          )}

          <div className="grid gap-2 pt-2">
            <button
              onClick={exportMarkdown}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/70 bg-white/70 py-2.5 text-xs font-medium text-sky-900 transition hover:border-sky-300 hover:bg-white"
            >
              <Download className="h-4 w-4 text-sky-600" />
              {copy.exportMd}
            </button>
            <button
              onClick={exportCsv}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/70 bg-white/70 py-2.5 text-xs font-medium text-sky-900 transition hover:border-sky-300 hover:bg-white"
            >
              <Download className="h-4 w-4 text-sky-600" />
              {copy.exportCsv}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
