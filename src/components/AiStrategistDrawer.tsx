"use client";

import { useState } from "react";
import { X, Send, Sparkles, Loader2, Wand2 } from "lucide-react";
import type { Campaign, CampaignBlock, ChatMessage, ContentPost, UiLang } from "@/types/campaign";
import { t } from "@/lib/i18n";

interface AiStrategistDrawerProps {
  open: boolean;
  campaign: Campaign;
  lang: UiLang;
  onClose: () => void;
  onUpdateCampaign: (patch: Partial<Campaign>) => void;
}

export function AiStrategistDrawer({
  open,
  campaign,
  lang,
  onClose,
  onUpdateCampaign,
}: AiStrategistDrawerProps) {
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const copy = t(lang);

  if (!open) return null;

  const sendMessage = async () => {
    const trimmed = input.trim();
    if (!trimmed || sending) return;
    setError(null);

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: "user",
      content: trimmed,
      timestamp: new Date().toISOString(),
    };
    const nextHistory = [...campaign.aiHistory, userMsg];
    onUpdateCampaign({ aiHistory: nextHistory });
    setInput("");
    setSending(true);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          history: nextHistory,
          languageMode: campaign.languageMode,
          campaignContext: {
            title: campaign.title,
            clientName: campaign.clientName,
            goal: campaign.goal,
            audience: campaign.audience,
            platforms: campaign.platforms,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gemini error");

      const assistantMsg: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        role: "assistant",
        content: data.reply,
        timestamp: new Date().toISOString(),
      };
      onUpdateCampaign({ aiHistory: [...nextHistory, assistantMsg] });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to reach Gemini API");
    } finally {
      setSending(false);
    }
  };

  const generateFullCampaign = async () => {
    setGenerating(true);
    setError(null);
    try {
      const brief = campaign.aiHistory
        .map((m) => `${m.role.toUpperCase()}: ${m.content}`)
        .join("\n");

      const res = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brief: `${brief}\nTitle: ${campaign.title}\nGoal: ${campaign.goal}\nAudience: ${campaign.audience}`,
          languageMode: campaign.languageMode,
          days: 5,
          platforms: campaign.platforms,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Campaign generation failed");

      const g = data.generated;
      const blocks: CampaignBlock[] = (g.blocks || []).map(
        (b: Partial<CampaignBlock>, idx: number) => ({
          id: `gen-b-${Date.now()}-${idx}`,
          type: b.type || "paragraph",
          content: b.content || "",
          ...(b.type === "todo" ? { checked: Boolean(b.checked) } : {}),
        })
      );
      const posts: ContentPost[] = (g.posts || []).map(
        (p: Partial<ContentPost>, idx: number) => ({
          id: `gen-p-${Date.now()}-${idx}`,
          day: p.day || idx + 1,
          dateLabel: p.dateLabel || `Day ${idx + 1}`,
          platform: p.platform || "TikTok",
          title: p.title || `Post ${idx + 1}`,
          hookEn: p.hookEn || "",
          hookAm: p.hookAm || "",
          captionEn: p.captionEn || "",
          captionAm: p.captionAm || "",
          cta: p.cta || "",
          hashtags: Array.isArray(p.hashtags) ? p.hashtags : [],
          status: p.status || "idea",
        })
      );

      onUpdateCampaign({
        title: g.title || campaign.title,
        goal: g.goal || campaign.goal,
        audience: g.audience || campaign.audience,
        blocks: blocks.length ? blocks : campaign.blocks,
        posts: posts.length ? posts : campaign.posts,
      });
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to generate campaign");
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-sky-950/25 backdrop-blur-sm">
      <div className="flex h-full w-full max-w-md flex-col border-l border-white/70 bg-white/80 shadow-2xl backdrop-blur-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/60 px-4 py-3.5">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-sky-600" />
            <div>
              <div className="text-sm font-semibold text-sky-950">{copy.askGemini}</div>
              <div className="font-mono text-[10px] text-sky-700/70">
                Mode: {campaign.languageMode.toUpperCase()} · Free Gemini API
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-sky-700/60 transition hover:bg-sky-100 hover:text-sky-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          {campaign.aiHistory.map((m) => (
            <div
              key={m.id}
              className={`rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-wrap ${
                m.role === "user"
                  ? "ml-8 bg-sky-500/15 text-sky-900 ring-1 ring-sky-400/30"
                  : "mr-6 border border-white/70 bg-white/70 text-sky-900"
              }`}
            >
              {m.content}
            </div>
          ))}
          {sending && (
            <div className="inline-flex items-center gap-2 rounded-xl border border-white/70 bg-white/70 px-3 py-2 text-xs text-sky-700/70">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-sky-600" />
              Gemini is thinking...
            </div>
          )}
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-600">
              {error}
            </div>
          )}
        </div>

        {/* Generate full plan CTA + input */}
        <div className="space-y-2.5 border-t border-white/60 p-4">
          <button
            onClick={generateFullCampaign}
            disabled={generating}
            className="brand-gradient flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-white shadow-lg shadow-sky-500/25 transition hover:shadow-sky-500/40 disabled:opacity-60"
          >
            {generating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                {copy.generating}
              </>
            ) : (
              <>
                <Wand2 className="h-4 w-4" />
                {copy.generateFullPlan}
              </>
            )}
          </button>

          <div className="flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") sendMessage();
              }}
              placeholder="Tell Gemini your brand, goal, or ask in አማርኛ..."
              className="flex-1 rounded-xl border border-white/70 bg-white/70 px-3 py-2 text-xs text-sky-950 placeholder-sky-700/40 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-200/60"
            />
            <button
              onClick={sendMessage}
              disabled={sending || !input.trim()}
              className="rounded-xl border border-sky-200 bg-white/70 px-3 text-sky-600 transition hover:border-sky-400 disabled:opacity-40"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
