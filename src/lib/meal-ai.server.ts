// Server-only: meal photo analysis through the Lovable AI Gateway (OpenAI Responses).
// Change AI_VISION_MODEL to switch provider/model; nothing else depends on it.
import { ScoreResultSchema, type MealEvidence, type MealScoreResult } from "./meal-score";
import { createLovableAiGatewayRunIdFetch } from "./ai/run-id.server.ts";
import { SCORE_RUBRIC } from "./meal-score-rubric.server";
import { groundItems, type Staple } from "./food-data";
import staplesJson from "../data/bls-staples.json";
export const AI_VISION_MODEL = "openai/gpt-6-luna";
export const FREE_SCANS_PER_DAY = 3;

/**
 * Provider switch. Default: Lovable AI Gateway (LOVABLE_API_KEY).
 * Set AI_PROVIDER=openai plus OPENAI_API_KEY (optional OPENAI_MODEL) to call OpenAI directly.
 */
export function resolveAiProvider(): { url: string; headers: Record<string, string>; model: string; provider: "openai" | "lovable" } {
  if (process.env["AI_PROVIDER"] === "openai") {
    const key = process.env["OPENAI_API_KEY"];
    if (!key) throw new AiError(401, "OPENAI_API_KEY missing");
    return {
      provider: "openai",
      url: `${(process.env["OPENAI_BASE_URL"] || "https://api.openai.com/v1").replace(/\/$/, "")}/responses`,
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      model: process.env["OPENAI_MODEL"] || "gpt-5-mini",
    };
  }
  const key = process.env["LOVABLE_API_KEY"];
  if (!key) throw new AiError(401, "LOVABLE_API_KEY missing");
  return {
    provider: "lovable",
    url: "https://ai.gateway.lovable.dev/v1/responses",
    headers: { "Content-Type": "application/json", "Lovable-API-Key": key, "X-Lovable-AIG-SDK": "fetch" },
    model: AI_VISION_MODEL,
  };
}

export interface MealAnalysis {
  name: string;
  items: { name: string; grams: number; kcal: number; protein: number; carbs: number; fat: number; bls?: { code: string; name: string } }[];
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  confidence: "low" | "medium" | "high";
  isFood: boolean;
  mealScore?: MealScoreResult | null;
}

const num = { type: "number" } as const;
const schema = {
  type: "object",
  additionalProperties: false,
  required: ["isFood", "name", "items", "kcal", "protein", "carbs", "fat", "confidence"],
  properties: {
    isFood: { type: "boolean" },
    name: { type: "string" },
    items: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["name", "grams", "kcal", "protein", "carbs", "fat"],
        properties: { name: { type: "string" }, grams: num, kcal: num, protein: num, carbs: num, fat: num },
      },
    },
    kcal: num,
    protein: num,
    carbs: num,
    fat: num,
    confidence: { type: "string", enum: ["low", "medium", "high"] },
  },
};

export class AiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

// Reasoning params are only valid for reasoning models (o1/o3/gpt-5/gpt-6 families);
// direct OpenAI rejects them on chat models such as gpt-4o-mini.
function supportsReasoning(model: string): boolean {
  const id = model.includes("/") ? model.slice(model.indexOf("/") + 1) : model;
  return /^(o[13]|gpt-[56])/.test(id);
}

function reasoningParams(model: string, summary: boolean): Record<string, unknown> {
  if (!supportsReasoning(model)) return {};
  return summary
    ? { reasoning: { effort: "low", summary: "auto" }, include: ["reasoning.encrypted_content"] }
    : { reasoning: { effort: "low" } };
}

export async function scoreMealEvidence(evidence: MealEvidence, lang: "de" | "en"): Promise<MealScoreResult> {
  const ai = resolveAiProvider();
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: blocked, error: stateError } = await supabaseAdmin.from("meal_ai_access_state").select("status,message").eq("model", ai.model).maybeSingle();
  if (stateError) throw new AiError(503, "AI access could not be verified");
  if (blocked) throw new AiError(blocked.status, blocked.message);
  const gateway = createLovableAiGatewayRunIdFetch();
  const scoreSchema = {
    type: "object", additionalProperties: false,
    required: ["score", "confidence", "explanation", "positives", "suggestion", "rubric_version"],
    properties: {
      score: { type: ["integer", "null"], minimum: 1, maximum: 10 },
      confidence: { type: "string", enum: ["low", "medium", "high"] },
      explanation: { type: "string" }, positives: { type: "array", items: { type: "string" }, maxItems: 2 },
      suggestion: { type: ["string", "null"] }, rubric_version: { type: "string", enum: ["meal-quality-v1"] },
    },
  };
  const response = await (ai.provider === "lovable" ? gateway.fetch : fetch)(ai.url, {
    method: "POST",
    headers: ai.headers,
    body: JSON.stringify({ model: ai.model, stream: true, store: false,
      ...reasoningParams(ai.model, true),
      input: [{ role: "system", content: `${SCORE_RUBRIC}\nWrite explanation, positives and suggestion in ${lang === "de" ? "German, friendly Du" : "English"}.` },
        { role: "user", content: JSON.stringify(evidence) }],
      text: { format: { type: "json_schema", name: "meal_quality", strict: true, schema: scoreSchema } },
    }),
  });
  if (!response.ok) {
    let message = `AI request failed (${response.status})`;
    let type = "";
    try { const body = await response.json() as { message?: string; error?: { message?: string; type?: string }; type?: string }; message = body.message ?? body.error?.message ?? message; type = body.type ?? body.error?.type ?? ""; } catch { /* retain safe status */ }
    // Provider access denials survive reloads and worker restarts; administrative recovery is explicit.
    if (response.status === 403 && !["provider_not_available_in_region", "model_requires_retention_consent", "model_vendor_not_enabled", "credit_limit_reached"].includes(type)) {
      const { error } = await supabaseAdmin.from("meal_ai_access_state").upsert({ model: ai.model, status: 403, message });
      if (error) console.error("AI denial persistence failed", error.message);
    }
    throw new AiError(response.status, message);
  }
  if (!response.body) throw new AiError(422, "AI returned no assessment");
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "", text = "", completed = false;
  const consume = (line: string) => {
    if (!line.startsWith("data:")) return;
    const payload = line.slice(5).trim();
    if (!payload || payload === "[DONE]") return;
    const event = JSON.parse(payload) as { type?: string; delta?: string; response?: { error?: { message?: string; code?: string } }; error?: { message?: string; code?: string } };
    if (event.type?.includes("refusal")) throw new AiError(422, event.delta || "AI declined this assessment");
    if (event.type === "response.output_text.delta") text += event.delta ?? "";
    if (event.type === "response.completed") completed = true;
    if (event.type === "response.failed" || event.type === "error") {
      const error = event.response?.error ?? event.error;
      throw new AiError(error?.code === "permission_error" ? 403 : 502, error?.message ?? "AI assessment failed");
    }
  };
  try {
    for (;;) {
      const chunk = await reader.read();
      if (chunk.done) break;
      buffer += decoder.decode(chunk.value, { stream: true });
      let index: number;
      while ((index = buffer.indexOf("\n")) >= 0) { consume(buffer.slice(0, index).trim()); buffer = buffer.slice(index + 1); }
    }
    if (buffer.trim()) consume(buffer.trim());
    if (!completed || !text) throw new AiError(422, "AI returned no complete assessment");
    return ScoreResultSchema.parse(JSON.parse(text));
  } catch (error) {
    if (error instanceof AiError && error.status === 403) await supabaseAdmin.from("meal_ai_access_state").upsert({ model: ai.model, status: 403, message: error.message });
    throw error;
  } finally { reader.releaseLock(); }
}

export async function analyzeMealImage(imageDataUrl: string, lang: "de" | "en"): Promise<MealAnalysis> {
  const ai = resolveAiProvider();
  const language = lang === "en" ? "English" : "German";
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: blocked } = await supabaseAdmin.from("meal_ai_access_state").select("status,message").eq("model", ai.model).maybeSingle();
  if (blocked) throw new AiError(blocked.status, blocked.message);
  const res = await fetch(ai.url, {
    method: "POST",
    headers: ai.headers,
    body: JSON.stringify({
      model: ai.model,
      stream: true,
      store: false,
      ...reasoningParams(ai.model, false),
      instructions:
        `You are a nutrition expert for German/DACH cuisine. Identify every food item in the photo, estimate realistic portion weights in grams, ` +
        `and estimate kcal, protein, carbs and fat (grams) per item using standard reference values (e.g. Bundeslebensmittelschlüssel). ` +
        `Totals must equal the sum of items. Write all names in ${language}. Give the meal a short friendly name. ` +
        `If the image shows no food, set isFood=false and return empty items with zero values.`,
      input: [
        {
          role: "user",
          content: [
            { type: "input_text", text: "Analyse this meal photo and return the nutrition estimate as JSON." },
            { type: "input_image", image_url: imageDataUrl },
          ],
        },
      ],
      text: { format: { type: "json_schema", name: "meal_analysis", strict: true, schema } },
    }),
  });
  if (!res.ok || !res.body) {
    let msg = `AI request failed (${res.status})`;
    try {
      const j = (await res.json()) as { error?: { message?: string }; message?: string };
      msg = j.error?.message ?? j.message ?? msg;
    } catch { /* ignore */ }
    throw new AiError(res.status, msg);
  }
  // Consume SSE stream, collect output text.
  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let buf = "";
  let text = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    let i: number;
    while ((i = buf.indexOf("\n")) >= 0) {
      const line = buf.slice(0, i).trim();
      buf = buf.slice(i + 1);
      if (!line.startsWith("data:")) continue;
      const payload = line.slice(5).trim();
      if (!payload || payload === "[DONE]") continue;
      try {
        const ev = JSON.parse(payload) as { type?: string; delta?: string; response?: { error?: { message?: string } } };
        if (ev.type === "response.output_text.delta" && ev.delta) text += ev.delta;
        if (ev.type === "response.failed") throw new AiError(502, ev.response?.error?.message ?? "AI failed");
      } catch (e) {
        if (e instanceof AiError) throw e;
      }
    }
  }
  if (!text) throw new AiError(422, "empty");
  const r = JSON.parse(text) as MealAnalysis;
  if (!r.isFood) return r;
  // Ground identified foods against BLS 4.0 reference values; portions stay as estimated.
  const items = groundItems(r.items, staplesJson as Staple[], lang);
  const sum = (k: "kcal" | "protein" | "carbs" | "fat") => Math.round(items.reduce((a, it) => a + it[k], 0) * 10) / 10;
  return { ...r, items, kcal: Math.round(sum("kcal")), protein: sum("protein"), carbs: sum("carbs"), fat: sum("fat") };
}
