import type { Targets } from './store';
export type NutritionField = keyof Targets;
export const nutritionLimits = { kcal: { min: 1200, max: 10000 }, protein: { min: 0, max: 2500 }, carbs: { min: 0, max: 2500 }, fat: { min: 0, max: 2500 } } as const;
const round = (n: number) => Math.round(n * 100) / 100;
/** Technical input guards, not personalised dietary recommendations. */
export function nutritionGoalEdit(targets: Targets, field: NutritionField, value: number): Targets | null {
  const { min, max } = nutritionLimits[field];
  if (!Number.isFinite(value) || value < min || value > max) return null;
  const next = { ...targets, [field]: round(value) };
  if (field !== 'kcal') {
    next.kcal = round(next.protein * 4 + next.carbs * 4 + next.fat * 9);
    return Object.entries(next).every(([key, n]) => {
      const bounds = nutritionLimits[key as NutritionField];
      return Number.isFinite(n) && n >= bounds.min && n <= bounds.max;
    }) ? next : null;
  }
  if (next.kcal === targets.kcal) return next;
  const energy = targets.protein * 4 + targets.carbs * 4 + targets.fat * 9;
  if (!Number.isFinite(energy) || energy <= 0 || [targets.protein, targets.carbs, targets.fat].some(n => !Number.isFinite(n) || n < 0)) return null;
  for (const key of ['protein', 'carbs', 'fat'] as const) next[key] = round(targets[key] * next.kcal / energy);
  return [next.protein, next.carbs, next.fat].some(n => n > 2500) ? null : next;
}
