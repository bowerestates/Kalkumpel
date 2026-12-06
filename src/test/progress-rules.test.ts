import { describe, expect, it } from "vitest";
import { calcStreak, weightsInPeriod, type Entry } from "@/lib/store";

const e = (date: string) => ({ id: date, date, meal: "lunch", name: "x", kcal: 1, protein: 0, carbs: 0, fat: 0 }) as Entry;
const now = new Date(2026, 9, 16, 12);

describe("streak grace", () => {
  it("bridges a single missed day without counting it", () => {
    expect(calcStreak([e("2026-10-16"), e("2026-10-14"), e("2026-10-13")], now)).toBe(3);
  });
  it("two missed days in a row end the streak", () => {
    expect(calcStreak([e("2026-10-16"), e("2026-10-13")], now)).toBe(1);
  });
  it("today not yet logged keeps yesterday's streak", () => {
    expect(calcStreak([e("2026-10-15"), e("2026-10-14")], now)).toBe(2);
  });
  it("no entries yesterday or today is zero", () => {
    expect(calcStreak([e("2026-10-13")], now)).toBe(0);
  });
});

describe("weight periods", () => {
  const ws = [{ date: "2026-07-01", kg: 80 }, { date: "2026-10-10", kg: 78 }, { date: "2026-10-16", kg: 77 }];
  it("7 days includes today and six days back", () => {
    expect(weightsInPeriod(ws, 7, now).map((w) => w.kg)).toEqual([78, 77]);
  });
  it("all returns everything sorted", () => {
    expect(weightsInPeriod([...ws].reverse(), null, now).map((w) => w.kg)).toEqual([80, 78, 77]);
  });
});
