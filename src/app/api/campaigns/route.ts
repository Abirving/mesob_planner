import { NextResponse } from "next/server";
import { getSupabaseClient } from "@/lib/supabase";
import type { Campaign } from "@/types/campaign";

function toRow(c: Campaign) {
  return {
    id: c.id,
    title: c.title,
    client_name: c.clientName,
    folder: c.folder,
    status: c.status,
    language_mode: c.languageMode,
    goal: c.goal,
    audience: c.audience,
    platforms: c.platforms,
    is_favorite: c.isFavorite,
    is_public: c.isPublic,
    share_slug: c.shareSlug,
    blocks: c.blocks,
    posts: c.posts,
    ai_history: c.aiHistory,
  };
}

function fromRow(r: Record<string, unknown>): Campaign {
  return {
    id: String(r.id),
    title: String(r.title || "Untitled Campaign"),
    clientName: String(r.client_name || "Personal"),
    folder: String(r.folder || "Active Campaigns"),
    status: (r.status as Campaign["status"]) || "draft",
    languageMode: (r.language_mode as Campaign["languageMode"]) || "bilingual",
    goal: String(r.goal || ""),
    audience: String(r.audience || ""),
    platforms: (r.platforms as Campaign["platforms"]) || ["TikTok", "Instagram", "Telegram"],
    isFavorite: Boolean(r.is_favorite),
    isPublic: Boolean(r.is_public),
    shareSlug: String(r.share_slug || ""),
    blocks: (r.blocks as Campaign["blocks"]) || [],
    posts: (r.posts as Campaign["posts"]) || [],
    aiHistory: (r.ai_history as Campaign["aiHistory"]) || [],
    createdAt: String(r.created_at || new Date().toISOString()),
    updatedAt: String(r.updated_at || new Date().toISOString()),
  };
}

export async function GET() {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ campaigns: [], configured: false });
  }

  const { data, error } = await supabase
    .from("campaigns")
    .select("*")
    .order("updated_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ campaigns: (data || []).map(fromRow), configured: true });
}

export async function POST(req: Request) {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });
  }

  const campaign = (await req.json()) as Campaign;
  const { data, error } = await supabase
    .from("campaigns")
    .upsert(toRow(campaign))
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ campaign: fromRow(data) }, { status: 201 });
}
