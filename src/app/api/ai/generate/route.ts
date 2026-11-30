import { NextResponse } from "next/server";
import { callGemini } from "@/lib/gemini";

export async function POST(req: Request) {
  try {
    const { brief, languageMode = "bilingual", days = 5, platforms = ["TikTok", "Instagram", "Telegram"] } =
      await req.json();

    const systemInstruction = `You are an expert bilingual (English + Amharic) social media campaign strategist.
Return ONLY valid JSON matching this exact shape:
{
  "title": "Short punchy campaign title",
  "goal": "Specific measurable campaign goal",
  "audience": "Target audience description",
  "blocks": [
    { "type": "h1", "content": "..." },
    { "type": "callout", "content": "..." },
    { "type": "h2", "content": "..." },
    { "type": "bullet", "content": "..." },
    { "type": "todo", "content": "...", "checked": false }
  ],
  "posts": [
    {
      "day": 1,
      "dateLabel": "Day 1 · Mon",
      "platform": "TikTok",
      "title": "Short post concept",
      "hookEn": "Scroll-stopping English hook",
      "hookAm": "Natural Amharic hook (አማርኛ)",
      "captionEn": "Actionable English caption/script",
      "captionAm": "Natural Amharic caption/script (አማርኛ)",
      "cta": "Clear call to action",
      "hashtags": ["#Tag1", "#Tag2"],
      "status": "idea"
    }
  ]
}
Generate ${days} diverse posts across ${platforms.join(", ")}. Always fill both English and natural Amharic fields when languageMode is "${languageMode}".`;

    const { text, model } = await callGemini({
      systemInstruction,
      prompt: `Build a complete campaign plan for this brief:\n${brief}`,
      jsonMode: true,
    });

    const parsed = JSON.parse(text);
    return NextResponse.json({ generated: parsed, model });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Generation failed";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
