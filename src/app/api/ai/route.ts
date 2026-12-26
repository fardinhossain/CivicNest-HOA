import { NextResponse } from "next/server";
import { suggestSeverityLocal } from "@/lib/ai/engine";
import type { ViolationCategory } from "@/lib/domain/types";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      mode?: "severity" | "notice";
      category?: ViolationCategory;
      description?: string;
      isRepeatProperty?: boolean;
    };

    const category = body.category ?? "Other";
    const description = String(body.description ?? "").slice(0, 1500);
    const isRepeat = Boolean(body.isRepeatProperty);

    // Local rule-based result is always available as deterministic baseline/fallback.
    const localResult = suggestSeverityLocal(category, description, isRepeat);

    const openAiKey = process.env.OPENAI_API_KEY;
    const geminiKey = process.env.GEMINI_API_KEY;

    // Optional live LLM enhancement when an environment key is configured; silently falls back on any error.
    if (openAiKey && body.mode === "severity" && description.trim().length > 10) {
      try {
        const res = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${openAiKey}`,
          },
          body: JSON.stringify({
            model: "gpt-4o-mini",
            temperature: 0.1,
            response_format: { type: "json_object" },
            messages: [
              {
                role: "system",
                content:
                  'Classify HOA property violation severity into "Low", "Medium", or "High". Return JSON: {"severity":"Low"|"Medium"|"High","reason":"one concise sentence"}.',
              },
              {
                role: "user",
                content: `Category: ${category}. Repeat offender within 90 days: ${isRepeat}. Description: ${description}`,
              },
            ],
          }),
          signal: AbortSignal.timeout(4000),
        });
        if (res.ok) {
          const data = (await res.json()) as {
            choices?: Array<{ message?: { content?: string } }>;
          };
          const parsed = JSON.parse(data.choices?.[0]?.message?.content ?? "{}") as {
            severity?: "Low" | "Medium" | "High";
            reason?: string;
          };
          if (parsed.severity && ["Low", "Medium", "High"].includes(parsed.severity) && parsed.reason) {
            return NextResponse.json({
              severity: parsed.severity,
              reason: parsed.reason,
              confidence: "High",
              engine: "llm",
            });
          }
        }
      } catch {
        // Silent fallback to local engine
      }
    } else if (geminiKey && body.mode === "severity" && description.trim().length > 10) {
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(geminiKey)}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [
                {
                  parts: [
                    {
                      text: `Classify HOA violation severity as Low, Medium, or High. Return JSON only: {"severity":"Low"|"Medium"|"High","reason":"one short sentence"}. Category: ${category}. Repeat: ${isRepeat}. Description: ${description}`,
                    },
                  ],
                },
              ],
              generationConfig: { responseMimeType: "application/json", temperature: 0.1 },
            }),
            signal: AbortSignal.timeout(4000),
          }
        );
        if (res.ok) {
          const data = (await res.json()) as {
            candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
          };
          const raw = data.candidates?.[0]?.content?.parts?.[0]?.text ?? "{}";
          const parsed = JSON.parse(raw) as {
            severity?: "Low" | "Medium" | "High";
            reason?: string;
          };
          if (parsed.severity && ["Low", "Medium", "High"].includes(parsed.severity) && parsed.reason) {
            return NextResponse.json({
              severity: parsed.severity,
              reason: parsed.reason,
              confidence: "High",
              engine: "llm",
            });
          }
        }
      } catch {
        // Silent fallback to local engine
      }
    }

    return NextResponse.json(localResult);
  } catch {
    return NextResponse.json(
      {
        severity: "Medium",
        reason: "Defaulted to Medium severity via local rules fallback.",
        confidence: "Medium",
        engine: "local-rules",
      },
      { status: 200 }
    );
  }
}
