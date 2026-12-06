import { z } from "zod";

export const RUBRIC_VERSION = "meal-quality-v1";
const nutrient = z.number().finite().min(0).nullable();
export const EvidenceSchema = z.object({
  source: z.enum(["photo", "barcode", "manual"]),
  identificationConfidence: z.enum(["low", "medium", "high"]).nullable().optional(),
  meal: z.enum(["breakfast", "lunch", "dinner", "snacks"]),
  name: z.string().max(300),
  ingredients: z.string().max(4000),
  items: z.array(z.object({ name: z.string().max(300), grams: nutrient })).max(50),
  nutrition: z.object({ kcal: nutrient, protein: nutrient, carbs: nutrient, fat: nutrient, fiber: nutrient, addedSugar: nutrient, saturatedFat: nutrient, salt: nutrient }),
});
export type MealEvidence = z.infer<typeof EvidenceSchema>;
export const ScoreResultSchema = z.object({
  score: z.number().int().min(1).max(10).nullable(),
  confidence: z.enum(["low", "medium", "high"]),
  explanation: z.string().min(1).max(400),
  positives: z.array(z.string().min(1).max(200)).max(2),
  suggestion: z.string().max(400).nullable(),
  rubric_version: z.literal(RUBRIC_VERSION),
});
export type MealScoreResult = z.infer<typeof ScoreResultSchema>;
export const SavedScoreSchema = z.object({ result: ScoreResultSchema, fingerprint: z.string(), status: z.enum(["valid", "outdated"]), language: z.enum(["de", "en"]) });
export type SavedMealScore = z.infer<typeof SavedScoreSchema>;
export function evidenceFingerprint(e: MealEvidence): string {
  // Canonical field ordering; the full serialized input avoids hash collisions.
  return JSON.stringify(EvidenceSchema.parse(e));
}
export function scoreIsCurrent(score: SavedMealScore | null | undefined, evidence: MealEvidence) {
  return score?.status === "valid" && score.result.rubric_version === RUBRIC_VERSION && score.fingerprint === evidenceFingerprint(evidence);
}
export function storedScore(value: unknown): SavedMealScore | null {
  const result = SavedScoreSchema.safeParse(value);
  return result.success ? result.data : null;
}
export function storedEvidence(value: unknown): MealEvidence | null {
  const result = EvidenceSchema.safeParse(value);
  return result.success ? result.data : null;
}
export function nutritionEvidence(f: { kcal: number; protein: number; carbs: number; fat: number }): MealEvidence["nutrition"] {
  return { ...f, fiber: null, addedSugar: null, saturatedFat: null, salt: null };
}

