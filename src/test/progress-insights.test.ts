import { describe, expect, it } from "vitest";
import { adultBmi, bmiCategory, bmiPosition, weeklyCalories } from "@/lib/progress-insights";
import { defaultProfile, type Entry } from "@/lib/store";
const entry = (date: string, kcal: number, correction = false): Entry => ({ id: `${date}-${kcal}`, date, kcal, correction, meal: "lunch", name: "meal", protein: 0, carbs: 0, fat: 0 });
const now = new Date(2026, 9, 22, 23, 28);
describe("historical weekly calorie averages", () => {
  it("uses local Monday–Sunday and excludes missing and future days", () => {
    const week = weeklyCalories([entry("2026-10-19", 2000), entry("2026-10-22", 1600), entry("2026-10-23", 9999)], 0, now);
    expect(week.days.map(d => d.key)).toEqual(["2026-10-19", "2026-10-20", "2026-10-21", "2026-10-22", "2026-10-23", "2026-10-24", "2026-10-25"]);
    expect(week.average).toBe(1800); expect(week.loggedDays).toBe(2); expect(week.days[4]?.kcal).toBeNull();
  });
  it("includes signed corrections once and clamps negative daily totals", () => {
    const week = weeklyCalories([entry("2026-10-19", 2000), entry("2026-10-19", -200, true), entry("2026-10-20", 300, true), entry("2026-10-21", -100, true)], 0, now);
    expect(week.average).toBe(700); expect(week.loggedDays).toBe(3);
  });
  it("offers four distinct weeks across month/year boundaries and empty is unknown", () => {
    const starts = [0, 1, 2, 3].map(i => weeklyCalories([], i, new Date(2027, 0, 3)).days[0]?.key);
    expect(starts).toEqual(["2026-12-28", "2026-12-21", "2026-12-14", "2026-12-07"]);
    expect(weeklyCalories([], 3, now).average).toBeNull();
  });
  it("Sunday belongs to the preceding Monday and Monday starts a new week", () => {
    expect(weeklyCalories([], 0, new Date(2026, 9, 25)).days[0]?.key).toBe("2026-10-19");
    expect(weeklyCalories([], 0, new Date(2026, 9, 26)).days[0]?.key).toBe("2026-10-26");
  });
  it("counts an explicitly recorded zero correction as logged, not missing", () => {
    const week = weeklyCalories([entry("2026-10-19", 0, true), entry("2026-10-20", 2000)], 0, now);
    expect(week.loggedDays).toBe(2); expect(week.average).toBe(1000); expect(week.days[0]?.kcal).toBe(0);
  });
  it("recomputes averages when a correction is replaced or deleted", () => {
    const meal = entry("2026-10-19", 2000);
    expect(weeklyCalories([meal, entry("2026-10-19", -200, true)], 0, now).average).toBe(1800);
    expect(weeklyCalories([meal, entry("2026-10-19", -500, true)], 0, now).average).toBe(1500);
    expect(weeklyCalories([meal], 0, now).average).toBe(2000);
  });
  it("keeps calendar days across the daylight-saving transition", () => {
    expect(weeklyCalories([], 0, new Date(2026, 9, 25, 23, 30)).days.map(d => d.key)).toEqual(["2026-10-19", "2026-10-20", "2026-10-21", "2026-10-22", "2026-10-23", "2026-10-24", "2026-10-25"]);
  });
});
describe("informational adult BMI", () => {
  it("uses weight divided by height squared", () => {
    const bmi = adultBmi({ ...defaultProfile, height: 200, weight: 100, age: 30 }, now);
    expect(bmi?.value).toBe(25); expect(bmi?.category).toBe("over");
  });
  it("classifies exact adult boundaries without rounding first", () => {
    expect([18.49, 18.5, 24.99, 25, 29.99, 30].map(bmiCategory)).toEqual(["under", "standard", "standard", "over", "over", "high"]);
  });
  it("places boundaries correctly and clamps extreme values", () => {
    expect([5, 18.5, 25, 30, 45].map(bmiPosition)).toEqual([0, 25, 50, 75, 100]);
  });
  it("withholds adult categories for minors and invalid measurements", () => {
    expect(adultBmi({ ...defaultProfile, age: 17 }, now)).toBeNull();
    expect(adultBmi({ ...defaultProfile, height: 0 }, now)).toBeNull();
    expect(adultBmi({ ...defaultProfile, weight: NaN }, now)).toBeNull();
  });
  it("uses the real birthday at the eighteenth birthday instead of stale age", () => {
    const profile = { ...defaultProfile, age: 30, onboardingDetails: { workouts: null, source: null, triedOtherApps: null, obstacle: null, accomplishment: null, weightUnit: "kg" as const, birthDate: "2008-10-23" } };
    expect(adultBmi(profile, now)).toBeNull();
    expect(adultBmi(profile, new Date(2026, 9, 23))?.value).toBeCloseTo(25.95, 2);
  });
  it("does not use legacy age when a supplied birthday is invalid or future", () => {
    const details = { workouts: null, source: null, triedOtherApps: null, obstacle: null, accomplishment: null, weightUnit: "kg" as const };
    expect(adultBmi({ ...defaultProfile, onboardingDetails: { ...details, birthDate: "2026-02-30" } }, now)).toBeNull();
    expect(adultBmi({ ...defaultProfile, onboardingDetails: { ...details, birthDate: "2027-01-01" } }, now)).toBeNull();
  });
});