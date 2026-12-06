import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { EvidenceSchema, type MealScoreResult } from "./meal-score";

export const scoreMeal = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => z.object({ evidence: EvidenceSchema, lang: z.enum(["de", "en"]) }).parse(data))
  .handler(async ({ data }): Promise<{ ok: true; result: MealScoreResult } | { ok: false; message: string; status: number }> => {
    const { scoreMealEvidence, AiError } = await import("./meal-ai.server");
    try { return { ok: true, result: await scoreMealEvidence(data.evidence, data.lang) }; }
    catch (error) {
      console.error("Meal scoring failed", error instanceof Error ? error.message : "Unknown error");
      return { ok: false, status: error instanceof AiError ? error.status : 502, message: error instanceof AiError ? error.message : "" };
    }
  });

const Input = z.object({
  image: z.string().startsWith("data:image/").max(4_000_000),
  lang: z.enum(["de", "en"]),
  accessToken: z.string().nullable(),
});

export type AnalyzeResult =
  | { ok: true; result: import("./meal-ai.server").MealAnalysis; used: number | null; limit: number }
  | { ok: false; reason: "quota" | "notFood" | "credits" | "error"; message?: string; used?: number; limit: number };

export const analyzeMeal = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => Input.parse(d))
  .handler(async ({ data }): Promise<AnalyzeResult> => {
    const { runMealScan } = await import("./meal-scan.server");
    return runMealScan(data.image, data.lang, data.accessToken);
  });
