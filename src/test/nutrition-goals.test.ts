import { expect, it } from 'vitest';
import { nutritionGoalEdit } from '../lib/nutrition-goals';
import { parseDecimal } from '../lib/format';
const t = { kcal: 2000, protein: 100, carbs: 250, fat: 100 };
it('automatically scales every macro when calories change', () => expect(nutritionGoalEdit(t, 'kcal', 2760)).toEqual({ kcal: 2760, protein: 120, carbs: 300, fat: 120 }));
it('protein edits update calories and preserve other macro amounts', () => expect(nutritionGoalEdit(t, 'protein', 125.5)).toEqual({ ...t, kcal: 2402, protein: 125.5 }));
it('carb edits update calories and preserve other macro amounts', () => expect(nutritionGoalEdit(t, 'carbs', 300)).toEqual({ ...t, kcal: 2500, carbs: 300 }));
it('fat edits update calories using 9 kcal per gram', () => expect(nutritionGoalEdit(t, 'fat', 120)).toEqual({ ...t, kcal: 2480, fat: 120 }));
it('does not rebalance unchanged calories', () => expect(nutritionGoalEdit(t, 'kcal', 2000)).toEqual(t));
it('rejects invalid calories and accepts technical boundaries', () => {
  for (const n of [NaN, Infinity, -1, 0, 1199, 10001]) expect(nutritionGoalEdit(t, 'kcal', n)).toBeNull();
  for (const n of [1200, 10000]) expect(nutritionGoalEdit(t, 'kcal', n)?.kcal).toBe(n);
});
it('accepts zero macros but rejects invalid macros', () => {
  expect(nutritionGoalEdit(t, 'carbs', 0)?.carbs).toBe(0);
  for (const n of [-1, 2501, NaN]) expect(nutritionGoalEdit(t, 'fat', n)).toBeNull();
});
it('accepts comma/dot without mutating saved targets', () => {
  for (const draft of ['125,5', '125.5']) expect(nutritionGoalEdit(t, 'protein', parseDecimal(draft))?.protein).toBe(125.5);
  expect(t.protein).toBe(100);
});
it('does not invent ratios for empty macros', () => expect(nutritionGoalEdit({ kcal: 2000, protein: 0, carbs: 0, fat: 0 }, 'kcal', 2400)).toBeNull());
it('rejects edits whose linked calories violate the guards', () => {
  expect(nutritionGoalEdit({ kcal: 1200, protein: 100, carbs: 200, fat: 0 }, 'carbs', 0)).toBeNull();
  expect(nutritionGoalEdit(t, 'fat', 1200)).toBeNull();
});
