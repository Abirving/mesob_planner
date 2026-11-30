"use client";

import { useState } from "react";
import { Plus, Trash2, Sparkles, Loader2 } from "lucide-react";
import type { ContentPost, Platform, PostStatus, UiLang } from "@/types/campaign";
import { t } from "@/lib/i18n";

interface ContentCalendarViewProps {
  posts: ContentPost[];
  lang: UiLang;
  onChangePosts: (posts: ContentPost[]) => void;
}

const PLATFORMS: Platform[] = [
  "TikTok",
  "Instagram",
  "Telegram",
  "Facebook",
  "YouTube Shorts",
  "LinkedIn",
];

const STATUSES: PostStatus[] = ["idea", "scripted", "filmed", "scheduled", "posted"];

export function ContentCalendarView({
  posts,
  lang,
  onChangePosts,
}: ContentCalendarViewProps) {
  const [busyId, setBusyId] = useState<string | null>(null);
  const copy = t(lang);

  const addPost = () => {
    const day = posts.length + 1;
    const created: ContentPost = {
      id: `post-${Date.now()}`,
      day,
      dateLabel: `Day ${day}`,
      platform: "TikTok",
      title: "New Campaign Post",
      hookEn: "",
      hookAm: "",
      captionEn: "",
      captionAm: "",
      cta: "",
      hashtags: ["#AddisAbaba"],
      status: "idea",
    };
    onChangePosts([...posts, created]);
  };

  const updatePost = (id: string, patch: Partial<ContentPost>) => {
    onChangePosts(posts.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  };

  const deletePost = (id: string) => {
    onChangePosts(posts.filter((p) => p.id !== id));
  };

  const aiAction = async (
    post: ContentPost,
    action: "amharic_hook" | "tiktok_script" | "telegram_post"
  ) => {
    setBusyId(post.id);
    try {
      const source = `${post.title}\nHook EN: ${post.hookEn}\nCaption EN: ${post.captionEn}`;
      const res = await fetch("/api/ai/rewrite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, content: source }),
      });
      const data = await res.json();
      if (data.result) {
        if (action === "amharic_hook") {
          updatePost(post.id, { hookAm: data.result });
        } else {
          updatePost(post.id, { captionAm: data.result });
        }
      }
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-5 px-4 py-6 sm:px-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-sky-950">{copy.calendarView}</h2>
          <p className="font-mono text-xs text-sky-700/70">
            {posts.length} scheduled items · Bilingual EN + አማርኛ
          </p>
        </div>
        <button
          onClick={addPost}
          className="brand-gradient inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-white shadow-lg shadow-sky-500/25 transition hover:shadow-sky-500/40"
        >
          <Plus className="h-4 w-4" />
          {copy.addPost}
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {posts.map((post) => (
          <div key={post.id} className="glass-card flex flex-col gap-3 rounded-2xl p-4">
            {/* Header row */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <input
                  value={post.dateLabel}
                  onChange={(e) => updatePost(post.id, { dateLabel: e.target.value })}
                  className="w-24 rounded-md border border-white/70 bg-white/70 px-2 py-1 font-mono text-[11px] text-sky-600 outline-none transition focus:border-sky-400"
                />
                <select
                  value={post.platform}
                  onChange={(e) =>
                    updatePost(post.id, { platform: e.target.value as Platform })
                  }
                  className="rounded-md border border-white/70 bg-white/70 px-2 py-1 font-mono text-[11px] text-sky-900 outline-none transition focus:border-sky-400"
                >
                  {PLATFORMS.map((pl) => (
                    <option key={pl} value={pl}>
                      {pl}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-1.5">
                <select
                  value={post.status}
                  onChange={(e) =>
                    updatePost(post.id, { status: e.target.value as PostStatus })
                  }
                  className="rounded-md border border-white/70 bg-white/70 px-2 py-1 font-mono text-[11px] text-sky-800 outline-none transition focus:border-sky-400"
                >
                  {STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {copy.statusLabels[st]}
                    </option>
                  ))}
                </select>
                <button
                  onClick={() => deletePost(post.id)}
                  className="rounded p-1 text-sky-700/50 hover:bg-rose-100 hover:text-rose-500"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Title */}
            <input
              value={post.title}
              onChange={(e) => updatePost(post.id, { title: e.target.value })}
              className="bg-transparent text-sm font-semibold text-sky-950 outline-none transition focus:text-sky-600"
              placeholder="Post concept title"
            />

            {/* Bilingual Hooks */}
            <div className="grid gap-2 sm:grid-cols-2">
              <div className="rounded-xl border border-white/70 bg-white/60 p-2.5">
                <div className="font-mono text-[10px] uppercase text-sky-700/70">Hook (EN)</div>
                <textarea
                  rows={2}
                  value={post.hookEn}
                  onChange={(e) => updatePost(post.id, { hookEn: e.target.value })}
                  className="mt-1 w-full resize-none bg-transparent text-xs text-sky-900 outline-none placeholder-sky-700/40"
                  placeholder="English scroll-stopper..."
                />
              </div>
              <div className="rounded-xl border border-white/70 bg-white/60 p-2.5">
                <div className="font-mono text-[10px] uppercase text-sky-600">
                  Hook (አማርኛ)
                </div>
                <textarea
                  rows={2}
                  value={post.hookAm}
                  onChange={(e) => updatePost(post.id, { hookAm: e.target.value })}
                  className="mt-1 w-full resize-none bg-transparent text-xs text-sky-900 outline-none placeholder-sky-700/40"
                  placeholder="የአማርኛ መሳቢያ..."
                />
              </div>
            </div>

            {/* Bilingual Captions */}
            <div className="grid gap-2 sm:grid-cols-2">
              <div className="rounded-xl border border-white/70 bg-white/60 p-2.5">
                <div className="font-mono text-[10px] uppercase text-sky-700/70">
                  Caption / Script (EN)
                </div>
                <textarea
                  rows={3}
                  value={post.captionEn}
                  onChange={(e) => updatePost(post.id, { captionEn: e.target.value })}
                  className="mt-1 w-full resize-none bg-transparent text-xs text-sky-900/90 outline-none placeholder-sky-700/40"
                />
              </div>
              <div className="rounded-xl border border-white/70 bg-white/60 p-2.5">
                <div className="font-mono text-[10px] uppercase text-sky-600">
                  Caption / Script (አማርኛ)
                </div>
                <textarea
                  rows={3}
                  value={post.captionAm}
                  onChange={(e) => updatePost(post.id, { captionAm: e.target.value })}
                  className="mt-1 w-full resize-none bg-transparent text-xs text-sky-900/90 outline-none placeholder-sky-700/40"
                />
              </div>
            </div>

            {/* AI quick action bar */}
            <div className="flex flex-wrap items-center gap-1.5 border-t border-white/60 pt-2.5">
              {(
                [
                  { id: "amharic_hook", label: "Amharic Hook" },
                  { id: "tiktok_script", label: "30s TikTok Script" },
                  { id: "telegram_post", label: "Telegram Post" },
                ] as const
              ).map((act) => (
                <button
                  key={act.id}
                  disabled={busyId === post.id}
                  onClick={() => aiAction(post, act.id)}
                  className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-white/70 px-2.5 py-1 font-mono text-[10px] text-sky-700 transition hover:border-sky-400"
                >
                  {busyId === post.id ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <Sparkles className="h-3 w-3" />
                  )}
                  {act.label}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
