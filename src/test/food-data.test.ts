import { describe, expect, it } from "vitest";
import staples from "@/data/bls-staples.json";
import { groundItems, type GroundableItem, matchStaple, parseOffProduct, parseUsdaFood, scalePer100, searchStaples, type Staple } from "@/lib/food-data";

const S = staples as Staple[];

describe("BLS staples", () => {
  it("ships about 500 foods with BLS codes", () => {
    expect(S.length).toBeGreaterThanOrEqual(450);
    expect(S.every((s) => /^[A-Z][0-9A-Z]{6}$/.test(s.code))).toBe(true);
  });
  it("finds Magerquark by search", () => {
    expect(searchStaples(S, "magerquark", "de")[0]?.de).toMatch(/Magerquark|Speisequark mager/);
  });
});

describe("AI grounding", () => {
  it("replaces values with BLS when the food matches plausibly", () => {
    const oats = S.find((s) => s.de === "Hafer Flocken")!;
    const [g] = groundItems<GroundableItem>([{ name: "Hafer Flocken", grams: 50, kcal: 180, protein: 6, carbs: 30, fat: 3 }], S, "de");
    expect(g?.bls?.code).toBe(oats.code);
    expect(g?.kcal).toBe(Math.round(oats.kcal / 2));
    expect(g?.grams).toBe(50);
  });
  it("matches German compound names from the AI", () => {
    expect(matchStaple(S, "Haferflocken", 360, "de")?.de).toBe("Hafer Flocken");
    expect(matchStaple(S, "Hähnchenbrust", 110, "de")?.de).toMatch(/^Hähnchen Brust/);
  });
  it("rejects matches whose energy density is more than 2x off", () => {
    expect(matchStaple(S, "Hafer Flocken", 900, "de")).toBeNull();
  });
});

describe("unknown nutrients stay unknown", () => {
  it("keeps missing Open Food Facts values null and scales others", () => {
    const p = parseOffProduct("123", { product_name: "X", nutriscore_grade: "b", nutriments: { "energy-kcal_100g": 200, proteins_100g: 10 } });
    expect(p.nutriScore).toBe("b");
    expect(p.per100.fiber).toBeNull();
    expect(scalePer100(p.per100, 50)).toMatchObject({ kcal: 100, protein: 5, fiber: null });
  });
  it("converts USDA sodium mg to salt g", () => {
    const f = parseUsdaFood({ fdcId: 1, description: "TEST", foodNutrients: [{ nutrientId: 1008, value: 100 }, { nutrientId: 1093, value: 400 }] });
    expect(f.per100.salt).toBe(1);
    expect(f.per100.protein).toBeNull();
  });
});
