// Browser-safe food reference helpers: BLS 4.0 staples, Open Food Facts and USDA products.
// All nutrient values are per 100 g; null means "unknown", never zero.
export interface Per100 {
  kcal: number;
  protein: number | null;
  carbs: number | null;
  fat: number | null;
  fiber: number | null;
  sugar: number | null;
  salt: number | null;
  satFat: number | null;
}

export interface Staple extends Omit<Per100, "kcal"> { code: string; de: string; en: string; kcal: number }

export type FoodSource = "bls" | "off" | "usda";
export type NutriScore = "a" | "b" | "c" | "d" | "e";

export interface FoodProduct {
  id: string;
  source: FoodSource;
  name: string;
  brand?: string | undefined;
  nutriScore?: NutriScore | undefined;
  servingGrams?: number | undefined;
  ingredients: string;
  per100: Per100;
}

export const stapleToProduct = (s: Staple, lang: "de" | "en"): FoodProduct => ({
  id: `bls:${s.code}`, source: "bls", name: lang === "en" ? s.en : s.de, ingredients: "",
  per100: { kcal: s.kcal, protein: s.protein, carbs: s.carbs, fat: s.fat, fiber: s.fiber, sugar: s.sugar, salt: s.salt, satFat: s.satFat },
});

const fold = (s: string) => s.toLowerCase().replace(/ß/g, "ss").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const words = (s: string) => fold(s).split(/[^a-z0-9]+/).filter(Boolean);

/** Rank staples: name starts with query, then a word starts with it, then contains it; shorter names first. */
export function searchStaples(staples: Staple[], query: string, lang: "de" | "en", limit = 30): Staple[] {
  const q = fold(query.trim());
  if (q.length < 2) return [];
  const ranked: { s: Staple; r: number; len: number }[] = [];
  for (const s of staples) {
    const n = fold(lang === "en" ? s.en : s.de);
    const alt = fold(lang === "en" ? s.de : s.en);
    let r = n.startsWith(q) ? 0 : words(n).some((w) => w.startsWith(q)) ? 1 : n.includes(q) ? 2 : alt.includes(q) ? 3 : -1;
    if (r < 0) continue;
    ranked.push({ s, r, len: n.length });
  }
  return ranked.sort((a, b) => a.r - b.r || a.len - b.len).slice(0, limit).map((x) => x.s);
}

const STOP = new Set(["mit", "und", "ohne", "roh", "gekocht", "gebraten", "frisch", "with", "and", "raw", "cooked", "fresh", "the", "der", "die", "das"]);

/**
 * Find a BLS reference for an AI-identified food. Accepts only when the staple's head word
 * appears in the item name and the AI's energy density is within 0.5–2× of the reference,
 * so implausible matches never overwrite the estimate.
 */
export function matchStaple(staples: Staple[], itemName: string, aiKcalPer100: number, lang: "de" | "en"): Staple | null {
  const tokens = words(itemName).filter((w) => w.length >= 3 && !STOP.has(w));
  if (!tokens.length || !(aiKcalPer100 > 0)) return null;
  let best: { s: Staple; hits: number; len: number } | null = null;
  for (const s of staples) {
    const sw = words(lang === "en" ? s.en : s.de).filter((w) => !STOP.has(w));
    const head = sw[0];
    if (!head || head.length < 3) continue;
    // German compounds: "haferflocken" matches "Hafer Flocken", "hähnchenbrust" matches "Hähnchen Brustfilet".
    const exact = tokens.includes(head);
    if (!exact && !(head.length >= 4 && tokens.some((t) => t.startsWith(head)))) continue;
    const ratio = aiKcalPer100 / Math.max(s.kcal, 1);
    if (ratio < 0.5 || ratio > 2) continue;
    const hits = sw.filter((w) => tokens.some((t) => t === w || (w.length >= 4 && t.includes(w)) || (t.length >= 4 && w.startsWith(t)))).length;
    const extra = sw.length - hits;
    const cand = { s, hits: hits - extra * 0.5 + (exact ? 0.25 : 0), len: sw.length };
    if (!best || cand.hits > best.hits || (cand.hits === best.hits && cand.len < best.len)) best = cand;
  }
  return best?.s ?? null;
}

export interface GroundableItem { name: string; grams: number; kcal: number; protein: number; carbs: number; fat: number; bls?: { code: string; name: string } }

/** Replace per-item nutrition with BLS reference values where a plausible match exists. Portions stay as estimated. */
export function groundItems<T extends GroundableItem>(items: T[], staples: Staple[], lang: "de" | "en"): T[] {
  return items.map((it) => {
    if (!(it.grams > 0)) return it;
    const s = matchStaple(staples, it.name, (it.kcal / it.grams) * 100, lang);
    if (!s || s.protein === null || s.carbs === null || s.fat === null) return it;
    const f = it.grams / 100;
    const r1 = (v: number) => Math.round(v * 10) / 10;
    return { ...it, kcal: Math.round(s.kcal * f), protein: r1(s.protein * f), carbs: r1(s.carbs * f), fat: r1(s.fat * f), bls: { code: s.code, name: lang === "en" ? s.en : s.de } };
  });
}

/** Scale per-100 g values to a portion, keeping unknowns unknown. */
export function scalePer100(p: Per100, grams: number): Per100 {
  const f = grams / 100;
  const sc = (v: number | null) => (v === null ? null : v * f);
  return { kcal: p.kcal * f, protein: sc(p.protein), carbs: sc(p.carbs), fat: sc(p.fat), fiber: sc(p.fiber), sugar: sc(p.sugar), salt: sc(p.salt), satFat: sc(p.satFat) };
}

const n = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) ? v : typeof v === "string" && v.trim() !== "" && Number.isFinite(Number(v)) ? Number(v) : null);

export function parseOffProduct(code: string, p: Record<string, unknown>): FoodProduct {
  const nu = (p["nutriments"] ?? {}) as Record<string, unknown>;
  const kj = n(nu["energy_100g"]);
  const grade = String(p["nutriscore_grade"] ?? "").toLowerCase();
  return {
    id: `off:${code}`, source: "off",
    name: String(p["product_name_de"] || p["product_name"] || code),
    brand: typeof p["brands"] === "string" ? p["brands"].split(",")[0]?.trim() || undefined : undefined,
    nutriScore: (["a", "b", "c", "d", "e"] as const).find((g) => g === grade),
    servingGrams: n(p["serving_quantity"]) ?? undefined,
    ingredients: String(p["ingredients_text_de"] || p["ingredients_text"] || ""),
    per100: { kcal: n(nu["energy-kcal_100g"]) ?? (kj !== null ? kj / 4.184 : 0), protein: n(nu["proteins_100g"]), carbs: n(nu["carbohydrates_100g"]), fat: n(nu["fat_100g"]), fiber: n(nu["fiber_100g"]), sugar: n(nu["sugars_100g"]), salt: n(nu["salt_100g"]), satFat: n(nu["saturated-fat_100g"]) },
  };
}

interface UsdaFood { fdcId: number; description: string; brandOwner?: string; brandName?: string; gtinUpc?: string; servingSize?: number; servingSizeUnit?: string; ingredients?: string; foodNutrients?: { nutrientId: number; value?: number }[] }

export function parseUsdaFood(f: UsdaFood): FoodProduct & { gtin?: string | undefined } {
  const get = (...ids: number[]) => { for (const id of ids) { const v = f.foodNutrients?.find((x) => x.nutrientId === id)?.value; if (typeof v === "number") return v; } return null; };
  const sodium = get(1093);
  const title = f.description.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
  return {
    id: `usda:${f.fdcId}`, source: "usda", name: title, brand: f.brandName || f.brandOwner || undefined,
    servingGrams: f.servingSizeUnit?.toLowerCase() === "g" && f.servingSize ? f.servingSize : undefined,
    ingredients: f.ingredients ?? "", gtin: f.gtinUpc,
    per100: { kcal: get(1008, 2047, 2048) ?? 0, protein: get(1003), carbs: get(1005), fat: get(1004), fiber: get(1079), sugar: get(2000), salt: sodium === null ? null : Math.round(sodium * 2.5) / 1000, satFat: get(1258) },
  };
}

export const sameGtin = (a: string, b: string) => a.replace(/^0+/, "") === b.replace(/^0+/, "");
