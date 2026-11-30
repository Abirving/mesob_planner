"use client";

import { useState } from "react";
import {
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Sparkles,
  CheckSquare,
  Square,
  Loader2,
} from "lucide-react";
import type { BlockType, CampaignBlock, UiLang } from "@/types/campaign";
import { t } from "@/lib/i18n";

interface NotionBlockEditorProps {
  blocks: CampaignBlock[];
  goal: string;
  audience: string;
  lang: UiLang;
  onChangeBlocks: (blocks: CampaignBlock[]) => void;
  onUpdateMeta: (patch: { goal?: string; audience?: string }) => void;
}

const BLOCK_TYPES: { type: BlockType; label: string }[] = [
  { type: "h1", label: "Heading 1" },
  { type: "h2", label: "Heading 2" },
  { type: "paragraph", label: "Paragraph" },
  { type: "bullet", label: "Bullet Point" },
  { type: "todo", label: "To-Do Checklist" },
  { type: "callout", label: "Callout Box" },
  { type: "quote", label: "Quote" },
  { type: "divider", label: "Divider" },
];

export function NotionBlockEditor({
  blocks,
  goal,
  audience,
  lang,
  onChangeBlocks,
  onUpdateMeta,
}: NotionBlockEditorProps) {
  const [slashBlockId, setSlashBlockId] = useState<string | null>(null);
  const [aiBusyId, setAiBusyId] = useState<string | null>(null);
  const copy = t(lang);

  const addBlock = (type: BlockType = "paragraph", afterIndex?: number) => {
    const newBlock: CampaignBlock = {
      id: `blk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type,
      content: "",
      ...(type === "todo" ? { checked: false } : {}),
    };
    const next = [...blocks];
    if (typeof afterIndex === "number") {
      next.splice(afterIndex + 1, 0, newBlock);
    } else {
      next.push(newBlock);
    }
    onChangeBlocks(next);
    setSlashBlockId(null);
  };

  const updateBlock = (id: string, patch: Partial<CampaignBlock>) => {
    onChangeBlocks(blocks.map((b) => (b.id === id ? { ...b, ...patch } : b)));
  };

  const removeBlock = (id: string) => {
    onChangeBlocks(blocks.filter((b) => b.id !== id));
  };

  const moveBlock = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= blocks.length) return;
    const next = [...blocks];
    const [item] = next.splice(index, 1);
    next.splice(target, 0, item);
    onChangeBlocks(next);
  };

  const runAiOnBlock = async (block: CampaignBlock, action: "translate" | "expand" | "amharic_hook") => {
    if (!block.content.trim()) return;
    setAiBusyId(block.id);
    try {
      const res = await fetch("/api/ai/rewrite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, content: block.content }),
      });
      const data = await res.json();
      if (data.result) {
        updateBlock(block.id, { content: data.result });
      }
    } finally {
      setAiBusyId(null);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-8">
      {/* Notion-style Campaign Properties Card */}
      <div className="glass grid gap-3 rounded-2xl p-4 sm:grid-cols-2">
        <div>
          <label className="block font-mono text-[10px] uppercase tracking-wider text-sky-700">
            Campaign Goal
          </label>
          <input
            value={goal}
            onChange={(e) => onUpdateMeta({ goal: e.target.value })}
            placeholder="e.g. 500 walk-ins & 1,500 Telegram joins"
            className="mt-1 w-full rounded-lg border border-white/70 bg-white/70 px-3 py-2 text-xs text-sky-950 placeholder-sky-700/40 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-200/60"
          />
        </div>
        <div>
          <label className="block font-mono text-[10px] uppercase tracking-wider text-sky-700">
            Target Audience
          </label>
          <input
            value={audience}
            onChange={(e) => onUpdateMeta({ audience: e.target.value })}
            placeholder="e.g. Young professionals in Addis Ababa (18–32)"
            className="mt-1 w-full rounded-lg border border-white/70 bg-white/70 px-3 py-2 text-xs text-sky-950 placeholder-sky-700/40 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-200/60"
          />
        </div>
      </div>

      {/* Blocks */}
      <div className="space-y-2">
        {blocks.map((block, index) => (
          <div
            key={block.id}
            className="group relative rounded-xl border border-transparent px-2 py-1.5 transition hover:border-white/70 hover:bg-white/50"
          >
            <div className="flex items-start gap-2">
              {/* Block type / reorder mini-bar */}
              <div className="mt-1 flex shrink-0 items-center gap-0.5 opacity-0 transition group-hover:opacity-100">
                <button
                  onClick={() => moveBlock(index, -1)}
                  className="rounded p-1 text-sky-700/50 hover:bg-white/80 hover:text-sky-900"
                  title="Move up"
                >
                  <ArrowUp className="h-3 w-3" />
                </button>
                <button
                  onClick={() => moveBlock(index, 1)}
                  className="rounded p-1 text-sky-700/50 hover:bg-white/80 hover:text-sky-900"
                  title="Move down"
                >
                  <ArrowDown className="h-3 w-3" />
                </button>
              </div>

              {/* Block content renderer */}
              <div className="min-w-0 flex-1">
                {block.type === "divider" ? (
                  <hr className="my-3 border-sky-200/70" />
                ) : (
                  <div className="flex items-start gap-2">
                    {block.type === "bullet" && (
                      <span className="mt-1.5 text-sky-500">•</span>
                    )}
                    {block.type === "todo" && (
                      <button
                        onClick={() => updateBlock(block.id, { checked: !block.checked })}
                        className="mt-1 text-sky-600"
                      >
                        {block.checked ? (
                          <CheckSquare className="h-4 w-4" />
                        ) : (
                          <Square className="h-4 w-4 text-sky-700/40" />
                        )}
                      </button>
                    )}

                    <textarea
                      rows={block.type === "callout" || block.content.length > 90 ? 2 : 1}
                      value={block.content}
                      onChange={(e) => {
                        const val = e.target.value;
                        updateBlock(block.id, { content: val });
                        if (val === "/") {
                          setSlashBlockId(block.id);
                        } else if (slashBlockId === block.id) {
                          setSlashBlockId(null);
                        }
                      }}
                      placeholder={copy.addBlock}
                      className={`w-full resize-none bg-transparent outline-none placeholder-sky-700/40 ${
                        block.type === "h1"
                          ? "text-2xl font-bold tracking-tight text-sky-950"
                          : block.type === "h2"
                            ? "mt-2 text-lg font-semibold text-sky-600"
                            : block.type === "callout"
                              ? "rounded-xl border border-sky-300/70 bg-sky-50/80 p-3 text-sm text-sky-900"
                              : block.type === "quote"
                                ? "border-l-2 border-sky-400 pl-3 text-sm italic text-sky-900/80"
                                : block.type === "todo" && block.checked
                                  ? "text-sm text-sky-700/50 line-through"
                                  : "text-sm leading-relaxed text-sky-900/90"
                      }`}
                    />
                  </div>
                )}

                {/* Slash menu */}
                {slashBlockId === block.id && (
                  <div className="glass-strong mt-2 grid grid-cols-2 gap-1 rounded-xl p-2 sm:grid-cols-4">
                    {BLOCK_TYPES.map((bt) => (
                      <button
                        key={bt.type}
                        onClick={() => {
                          updateBlock(block.id, { type: bt.type, content: "" });
                          setSlashBlockId(null);
                        }}
                        className="rounded-lg px-2.5 py-1.5 text-left text-xs text-sky-900 transition hover:bg-sky-500/15 hover:text-sky-700"
                      >
                        {bt.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Right block actions: AI + Delete */}
              <div className="flex shrink-0 items-center gap-1 opacity-0 transition group-hover:opacity-100">
                {block.type !== "divider" && (
                  <>
                    <button
                      onClick={() => runAiOnBlock(block, "translate")}
                      disabled={aiBusyId === block.id}
                      className="inline-flex items-center gap-1 rounded-md border border-sky-200 bg-white/70 px-2 py-1 font-mono text-[10px] text-sky-700 transition hover:border-sky-400"
                      title="Translate EN <-> Amharic with Gemini"
                    >
                      {aiBusyId === block.id ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <Sparkles className="h-3 w-3" />
                      )}
                      EN↔አማ
                    </button>
                    <button
                      onClick={() => runAiOnBlock(block, "expand")}
                      disabled={aiBusyId === block.id}
                      className="rounded-md border border-sky-200 bg-white/70 px-2 py-1 font-mono text-[10px] text-sky-800 transition hover:border-sky-400 hover:text-sky-600"
                      title="Expand with Gemini"
                    >
                      Expand
                    </button>
                  </>
                )}
                <button
                  onClick={() => removeBlock(block.id)}
                  className="rounded p-1 text-sky-700/50 hover:bg-rose-100 hover:text-rose-500"
                  title="Delete block"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add block toolbar */}
      <div className="flex flex-wrap items-center gap-2 border-t border-white/60 pt-4">
        {BLOCK_TYPES.map((bt) => (
          <button
            key={bt.type}
            onClick={() => addBlock(bt.type)}
            className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-white/70 px-3 py-1.5 text-xs text-sky-800 transition hover:border-sky-400 hover:text-sky-600"
          >
            <Plus className="h-3 w-3" />
            {bt.label}
          </button>
        ))}
      </div>
    </div>
  );
}
