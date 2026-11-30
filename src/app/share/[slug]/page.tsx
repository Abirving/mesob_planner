import Link from "next/link";
import { getSupabaseClient } from "@/lib/supabase";
import type { CampaignBlock, ContentPost } from "@/types/campaign";

export const dynamic = "force-dynamic";

export default async function SharedCampaignPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = getSupabaseClient();

  if (!supabase) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-20 text-center">
        <h1 className="text-xl font-bold text-sky-950">Public Client Share Requires Supabase</h1>
        <p className="mt-2 text-sm text-sky-700/70">
          Connect your free Supabase project in <code>.env.local</code> and enable public sharing on a campaign to view read-only client links here.
        </p>
        <Link
          href="/"
          className="brand-gradient mt-6 inline-block rounded-xl px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-sky-500/25"
        >
          Back to Workspace
        </Link>
      </div>
    );
  }

  const { data } = await supabase
    .from("campaigns")
    .select("*")
    .eq("share_slug", slug)
    .eq("is_public", true)
    .single();

  if (!data) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-20 text-center">
        <h1 className="text-xl font-bold text-sky-950">Campaign Not Found or Private</h1>
        <Link
          href="/"
          className="brand-gradient mt-6 inline-block rounded-xl px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-sky-500/25"
        >
          Open Planner
        </Link>
      </div>
    );
  }

  const blocks = (data.blocks || []) as CampaignBlock[];
  const posts = (data.posts || []) as ContentPost[];

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-6 py-12">
      <header className="border-b border-white/60 pb-6">
        <div className="font-mono text-xs uppercase tracking-wider text-sky-600">
          Client Campaign Preview · {data.client_name}
        </div>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-sky-950">{data.title}</h1>
        {data.goal && <p className="mt-2 text-sm text-sky-900/90">Goal: {data.goal}</p>}
      </header>

      <section className="space-y-3">
        {blocks.map((b) => (
          <div key={b.id} className="text-sm leading-relaxed text-sky-900">
            {b.type === "h1" && <h2 className="text-xl font-bold text-sky-950">{b.content}</h2>}
            {b.type === "h2" && <h3 className="text-base font-semibold text-sky-600">{b.content}</h3>}
            {b.type === "callout" && (
              <div className="rounded-xl border border-sky-300/70 bg-sky-50/80 p-3 text-sky-900">
                {b.content}
              </div>
            )}
            {b.type === "bullet" && <div>• {b.content}</div>}
            {b.type === "todo" && <div>{b.checked ? "☑" : "☐"} {b.content}</div>}
            {b.type === "paragraph" && <p>{b.content}</p>}
            {b.type === "quote" && <blockquote className="border-l-2 border-sky-400 pl-3 italic">{b.content}</blockquote>}
          </div>
        ))}
      </section>

      <section className="space-y-4">
        <h2 className="font-mono text-xs uppercase tracking-wider text-sky-600">
          Content Calendar ({posts.length} Posts)
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          {posts.map((p) => (
            <div key={p.id} className="glass-card space-y-2 rounded-2xl p-4">
              <div className="flex justify-between font-mono text-[11px] text-sky-600">
                <span>{p.dateLabel} · {p.platform}</span>
                <span className="uppercase text-sky-700/60">{p.status}</span>
              </div>
              <div className="text-sm font-semibold text-sky-950">{p.title}</div>
              {p.hookEn && <div className="text-xs text-sky-900/90"><strong>EN Hook:</strong> {p.hookEn}</div>}
              {p.hookAm && <div className="text-xs text-sky-800"><strong>አማርኛ Hook:</strong> {p.hookAm}</div>}
              {p.captionEn && <p className="text-xs text-sky-700/70">{p.captionEn}</p>}
              {p.captionAm && <p className="text-xs text-sky-900/90">{p.captionAm}</p>}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
