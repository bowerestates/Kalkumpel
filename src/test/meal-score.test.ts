import { describe, expect, it } from "vitest";
import { EvidenceSchema, ScoreResultSchema, evidenceFingerprint, nutritionEvidence, scoreIsCurrent, storedScore, type MealEvidence, type SavedMealScore } from "@/lib/meal-score";

const evidence: MealEvidence = { source: "manual", meal: "snacks", name: "Apfel", ingredients: "Apfel", items: [{ name: "Apfel", grams: 150 }], nutrition: nutritionEvidence({ kcal: 80, protein: 0.5, carbs: 20, fat: 0.1 }) };
const result = { score: 8, confidence: "low" as const, explanation: "Der Apfel bringt pflanzliche Vielfalt in Deinen Snack.", positives: ["Obst"], suggestion: null, rubric_version: "meal-quality-v1" as const };
const saved: SavedMealScore = { result, fingerprint: evidenceFingerprint(evidence), status: "valid", language: "de" };
describe("Meal quality scoring", () => {
  it("preserves unknown nutrient evidence as null", () => {
    const parsed = EvidenceSchema.parse(evidence);
    expect(parsed.nutrition.fiber).toBeNull(); expect(parsed.nutrition.addedSugar).toBeNull(); expect(parsed.nutrition.salt).toBeNull();
  });
  it("validates a high score independently from low confidence", () => {
    expect(ScoreResultSchema.parse(result).score).toBe(8);
    expect(ScoreResultSchema.parse({ ...result, score: null }).confidence).toBe("low");
    for (const score of [0, 11, 4.5]) expect(ScoreResultSchema.safeParse({ ...result, score }).success).toBe(false);
    expect(ScoreResultSchema.safeParse({ ...result, positives: ["a", "b", "c"] }).success).toBe(false);
  });
  it("invalidates edits to ingredients, portions, nutrition and meal context", () => {
    expect(scoreIsCurrent(saved, evidence)).toBe(true);
    for (const changed of [{ ...evidence, ingredients: "Apfel, Nüsse" }, { ...evidence, items: [{ name: "Apfel", grams: 300 }] }, { ...evidence, nutrition: { ...evidence.nutrition, fiber: 4 } }, { ...evidence, meal: "lunch" as const }]) expect(scoreIsCurrent(saved, changed)).toBe(false);
    expect(scoreIsCurrent({ ...saved, status: "outdated" }, evidence)).toBe(false);
  });
  it("restores valid persisted scores without generating new assessments", () => {
    expect(storedScore(JSON.parse(JSON.stringify(saved)))).toEqual(saved);
    expect(storedScore({ ...saved, result: { ...result, rubric_version: "old" } })).toBeNull();
  });
});
