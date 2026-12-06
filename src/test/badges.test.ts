import { describe, expect, it } from "vitest";
import { badgeProgress, earnedIds, longestRun } from "@/lib/badges";
import { calcTargets, defaultProfile, waterTarget, type Entry } from "@/lib/store";

const now = new Date("2026-10-16T12:00:00");
const e = (date: string, meal: Entry["meal"], name = "Brot", kcal = 500, extra: Partial<Entry> = {}): Entry =>
  ({ id: `${date}-${meal}-${name}`, date, meal, name, kcal, protein: 0, carbs: 0, fat: 0, ...extra });
const base = { profile: defaultProfile, targets: { ...calcTargets(defaultProfile), kcal: 2000 }, weights: [] };

describe("badges", () => {
  it("counts longest run of consecutive days", () => {
    expect(longestRun(new Set(["2026-10-01", "2026-10-02", "2026-10-03", "2026-10-05"]))).toBe(3);
  });
  it("5 meals unlock Erster Biss, 4 do not", () => {
    const four = ["01", "02", "03", "04"].map((d) => e(`2026-09-${d}`, "lunch"));
    expect(earnedIds({ ...base, entries: four }, now)).not.toContain("meals5");
    expect(earnedIds({ ...base, entries: [...four, e("2026-09-05", "lunch")] }, now)).toContain("meals5");
  });
  it("corrections do not count as meals", () => {
    const list = ["01", "02", "03", "04"].map((d) => e(`2026-09-${d}`, "lunch")).concat(e("2026-09-05", "snacks", "K", 100, { correction: true }));
    expect(badgeProgress({ ...base, entries: list }, now).meals5).toBe(4);
  });
  it("Clean Sweep needs breakfast, lunch and dinner on one day", () => {
    expect(earnedIds({ ...base, entries: [e("2026-10-10", "breakfast"), e("2026-10-10", "lunch")] }, now)).not.toContain("cleanSweep");
    expect(earnedIds({ ...base, entries: [e("2026-10-10", "breakfast"), e("2026-10-10", "lunch"), e("2026-10-10", "dinner")] }, now)).toContain("cleanSweep");
  });
  it("Doppelgänger: same meal on two consecutive days", () => {
    expect(earnedIds({ ...base, entries: [e("2026-10-10", "lunch", "Pasta"), e("2026-10-11", "lunch", "pasta ")] }, now)).toContain("doppelganger");
    expect(earnedIds({ ...base, entries: [e("2026-10-10", "lunch", "Pasta"), e("2026-10-12", "lunch", "Pasta")] }, now)).not.toContain("doppelganger");
  });
  it("Gremlin: meal saved between 0 and 4 am", () => {
    const at = (h: number) => new Date(2026, 9, 10, h, 30).getTime();
    expect(earnedIds({ ...base, entries: [e("2026-10-10", "snacks", "Chips", 200, { createdAt: at(2) })] }, now)).toContain("gremlin");
    expect(earnedIds({ ...base, entries: [e("2026-10-10", "snacks", "Chips", 200, { createdAt: at(5) })] }, now)).not.toContain("gremlin");
  });
  it("Grüne Kraft: greens on 5 different days", () => {
    const days = ["01", "02", "03", "04"].map((d) => e(`2026-10-${d}`, "lunch", "Salat"));
    expect(badgeProgress({ ...base, entries: days }, now).greens).toBe(4);
    expect(earnedIds({ ...base, entries: [...days, e("2026-10-05", "dinner", "Spinat-Lasagne")] }, now)).toContain("greens");
  });
  it("calorie goal hit only when 80–105 % of goal", () => {
    expect(earnedIds({ ...base, entries: [e("2026-10-10", "lunch", "A", 1000)] }, now)).not.toContain("target1");
    expect(earnedIds({ ...base, entries: [e("2026-10-10", "lunch", "A", 1900)] }, now)).toContain("target1");
  });
  it("weight lost milestones from first to latest weigh-in", () => {
    const weights = [{ date: "2026-10-01", kg: 80 }, { date: "2026-10-10", kg: 77.4 }];
    const ids = earnedIds({ ...base, profile: { ...defaultProfile, goal: "lose", targetWeight: 70 }, entries: [], weights }, now);
    expect(ids).toContain("lost2_5");
    expect(ids).not.toContain("lost5");
  });
  it("invite badges stay locked until that feature exists", () => {
    const ids = earnedIds({ ...base, entries: [] }, now);
    expect(ids.some((id) => id.startsWith("invite"))).toBe(false);
  });
  it("water target is 35 ml per kg with a 2,0 L minimum", () => {
    expect(waterTarget({ weight: 80 })).toBe(2800);
    expect(waterTarget({ weight: 50 })).toBe(2000);
  });
  it("water badges count only days that reach the personal target", () => {
    const profile = { ...defaultProfile, weight: 80 };
    const water = { "2026-10-08": 2800, "2026-10-09": 3000, "2026-10-10": 2900, "2026-10-11": 2700 };
    const ids = earnedIds({ ...base, profile, entries: [], water }, now);
    expect(ids).toContain("water1");
    expect(ids).toContain("water3");
    expect(ids).not.toContain("water10");
    expect(earnedIds({ ...base, profile, entries: [], water: { "2026-10-11": 2750 } }, now)).not.toContain("water1");
  });
});
