const DEFAULT_MODELS = [
  process.env.GEMINI_MODEL || "gemini-2.5-flash",
  "gemini-2.5-flash-lite",
  "gemini-2.0-flash",
];

interface GeminiOptions {
  systemInstruction: string;
  prompt: string;
  jsonMode?: boolean;
}

export async function callGemini({
  systemInstruction,
  prompt,
  jsonMode = false,
}: GeminiOptions): Promise<{ text: string; model: string }> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("MISSING_GEMINI_API_KEY");
  }

  let lastError = "Unknown Gemini API error";

  for (const model of DEFAULT_MODELS) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
      apiKey
    )}`;

    const body: Record<string, unknown> = {
      system_instruction: {
        parts: [{ text: systemInstruction }],
      },
      contents: [
        {
          role: "user",
          parts: [{ text: prompt }],
        },
      ],
      generationConfig: {
        temperature: jsonMode ? 0.4 : 0.7,
        ...(jsonMode ? { responseMimeType: "application/json" } : {}),
      },
    };

    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const errBody = await res.text();
      lastError = `${model} (${res.status}): ${errBody.slice(0, 200)}`;
      if (res.status === 404 || res.status === 429 || res.status === 503) {
        continue;
      }
      throw new Error(lastError);
    }

    const data = await res.json();
    const text =
      data?.candidates?.[0]?.content?.parts
        ?.map((p: { text?: string }) => p.text || "")
        .join("")
        .trim() || "";

    if (text) {
      return { text, model };
    }
  }

  throw new Error(lastError);
}
