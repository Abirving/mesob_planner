import { NextResponse } from "next/server";
import { callGemini } from "@/lib/gemini";

export async function POST(req: Request) {
  try {
    const { message, history = [], languageMode = "bilingual", campaignContext = {} } = await req.json();

    const langInstruction =
      languageMode === "am"
        ? "Respond in natural, modern Amharic (አማርኛ)."
        : languageMode === "en"
          ? "Respond in crisp, practical English."
          : "Respond in a natural bilingual format: concise English paired with natural Addis-style Amharic (አማርኛ) where helpful.";

    const systemInstruction = `You are a senior social media strategist specializing in Ethiopian & global growth (TikTok, Instagram, Telegram, Facebook).
${langInstruction}
Your job is to:
1. If the user's request is missing key details (brand/product, goal, target audience, platforms, or budget/timeline), ask 3-4 short, numbered clarifying questions before they generate the full campaign.
2. If they already gave enough details, confirm the strategy angle and tell them they can click "Generate Full Campaign" to populate their Notion workspace, content calendar, and Kanban board.
Keep replies concise, structured, and free of corporate fluff.`;

    const transcript = history
      .slice(-8)
      .map((m: { role: string; content: string }) => `${m.role.toUpperCase()}: ${m.content}`)
      .join("\n");

    const prompt = `Current campaign context: ${JSON.stringify(campaignContext)}
Conversation so far:
${transcript}

USER: ${message}`;

    const { text, model } = await callGemini({ systemInstruction, prompt });
    return NextResponse.json({ reply: text, model });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to reach Gemini";
    if (msg === "MISSING_GEMINI_API_KEY") {
      return NextResponse.json(
        {
          reply:
            "Gemini API key is not set yet. Add GEMINI_API_KEY to .env.local (free at aistudio.google.com/apikey) and restart the server. In the meantime, tell me: 1) Brand & product? 2) Main goal? 3) Target audience? 4) Platforms (TikTok / Instagram / Telegram)?",
          demo: true,
        },
        { status: 200 }
      );
    }
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
