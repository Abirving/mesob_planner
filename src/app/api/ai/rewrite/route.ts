import { NextResponse } from "next/server";
import { callGemini } from "@/lib/gemini";

export async function POST(req: Request) {
  try {
    const { action, content } = await req.json();

    const prompts: Record<string, string> = {
      amharic_hook: "Rewrite this into 3 punchy, scroll-stopping Amharic (አማርኛ) TikTok/Reels hooks with natural Addis phrasing.",
      tiktok_script: "Turn this into a crisp 30-second TikTok script (Hook 0-3s, Value 3-22s, CTA 22-30s) in English + Amharic.",
      telegram_post: "Turn this into a high-converting Telegram channel announcement in English + Amharic with clean spacing and clear CTA.",
      translate: "Translate this cleanly between English and natural Amharic (if English -> Amharic; if Amharic -> English).",
      expand: "Expand this into a sharper, more actionable strategy block with concrete tactics.",
    };

    const instruction = prompts[action] || prompts.expand;
    const { text, model } = await callGemini({
      systemInstruction: "You are a concise bilingual (Amharic + English) social media strategist. Return only the improved copy.",
      prompt: `${instruction}\n\nSource text:\n${content}`,
    });

    return NextResponse.json({ result: text, model });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Rewrite failed";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
