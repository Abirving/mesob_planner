import { NextResponse } from "next/server";
import { getSupabaseClient } from "@/lib/supabase";
import type { Campaign } from "@/types/campaign";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });
  }

  const { id } = await context.params;
  const c = (await req.json()) as Campaign;

  const { error } = await supabase
    .from("campaigns")
    .upsert({
      id,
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
    });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });
  }

  const { id } = await context.params;
  const { error } = await supabase.from("campaigns").delete().eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
