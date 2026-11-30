"use client";

import type { ContentPost, PostStatus, UiLang } from "@/types/campaign";
import { t } from "@/lib/i18n";

interface KanbanBoardViewProps {
  posts: ContentPost[];
  lang: UiLang;
  onChangePosts: (posts: ContentPost[]) => void;
}

const COLUMNS: PostStatus[] = ["idea", "scripted", "filmed", "scheduled", "posted"];

export function KanbanBoardView({ posts, lang, onChangePosts }: KanbanBoardViewProps) {
  const copy = t(lang);

  const moveStatus = (postId: string, status: PostStatus) => {
    onChangePosts(posts.map((p) => (p.id === postId ? { ...p, status } : p)));
  };

  return (
    <div className="flex h-full gap-4 overflow-x-auto px-4 py-6 sm:px-8">
      {COLUMNS.map((col) => {
        const items = posts.filter((p) => p.status === col);
        return (
          <div
            key={col}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              const postId = e.dataTransfer.getData("text/plain");
              if (postId) moveStatus(postId, col);
            }}
            className="glass flex w-72 shrink-0 flex-col rounded-2xl p-3"
          >
            <div className="mb-3 flex items-center justify-between px-1">
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-sky-800">
                {copy.statusLabels[col]}
              </span>
              <span className="rounded-full bg-sky-100 px-2 py-0.5 font-mono text-[10px] text-sky-700">
                {items.length}
              </span>
            </div>

            <div className="flex-1 space-y-2.5">
              {items.map((post) => (
                <div
                  key={post.id}
                  draggable
                  onDragStart={(e) => e.dataTransfer.setData("text/plain", post.id)}
                  className="glass-card cursor-grab rounded-xl p-3 active:cursor-grabbing"
                >
                  <div className="flex items-center justify-between font-mono text-[10px]">
                    <span className="text-sky-600">{post.platform}</span>
                    <span className="text-sky-700/60">{post.dateLabel}</span>
                  </div>
                  <div className="mt-1.5 text-xs font-semibold text-sky-950">
                    {post.title}
                  </div>
                  {post.hookAm && (
                    <div className="mt-1 line-clamp-2 text-[11px] text-sky-800/70">
                      {post.hookAm}
                    </div>
                  )}
                  <div className="mt-2.5 flex flex-wrap gap-1">
                    {COLUMNS.filter((c) => c !== col).map((target) => (
                      <button
                        key={target}
                        onClick={() => moveStatus(post.id, target)}
                        className="rounded border border-sky-200 bg-white/70 px-1.5 py-0.5 font-mono text-[9px] text-sky-700 transition hover:border-sky-400 hover:text-sky-600"
                      >
                        → {copy.statusLabels[target]}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
