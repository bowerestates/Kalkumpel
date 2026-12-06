import { describe, expect, it } from "vitest";
import { defaultProfile } from "@/lib/store";
import { weightHistoryPatch, weightSummary } from "@/lib/weight-history";

const state = { profile: { ...defaultProfile, weight: 78 }, weights: [{ date: "2026-09-12", kg: 80 }, { date: "2026-10-22", kg: 78 }] };
describe("weight history", () => {
  it("derives latest date and signed change from the earliest real baseline", () => {
    const summary = weightSummary([...state.weights].reverse());
    expect(summary.latest).toEqual({ date: "2026-10-22", kg: 78 });
    expect(summary.first?.date).toBe("2026-09-12");
    expect(summary.change).toBe(-2);
  });
  it("does not invent a change without two records", () => {
    expect(weightSummary([]).latest).toBeUndefined();
    expect(weightSummary([state.weights[0]].filter(w => w !== undefined)).change).toBeNull();
  });
  it("upserts one entry on the same local-calendar day", () => {
    const patch = weightHistoryPatch(state, { date: "2026-10-22", kg: 77.5 });
    expect(patch?.weights).toEqual([{ date: "2026-09-12", kg: 80 }, { date: "2026-10-22", kg: 77.5 }]);
    expect(patch?.profile.weight).toBe(77.5);
  });
  it("accepts the existing inclusive 20–400 kg limits", () => {
    expect(weightHistoryPatch(state, { date: "2026-10-23", kg: 20 })?.profile.weight).toBe(20);
    expect(weightHistoryPatch(state, { date: "2026-10-23", kg: 400 })?.profile.weight).toBe(400);
    for (const kg of [19.9, 400.1, NaN, Infinity]) expect(weightHistoryPatch(state, { date: "2026-10-23", kg })).toBeNull();
  });
  it("historical edits do not replace the latest profile weight", () => {
    expect(weightHistoryPatch(state, { date: "2026-09-12", kg: 81 })?.profile.weight).toBe(78);
  });
  it("deleting the latest record restores the previous weight; deleting the last retains profile weight", () => {
    expect(weightHistoryPatch(state, { date: "2026-10-22", remove: true })?.profile.weight).toBe(80);
    expect(weightHistoryPatch({ ...state, weights: [] }, { date: "2026-10-22", remove: true })?.profile.weight).toBe(78);
  });
  it("add, edit and delete never return a nutrition-target update or change other profile fields", () => {
    for (const action of [{ date: "2026-10-23", kg: 77 }, { date: "2026-09-12", kg: 81 }, { date: "2026-10-22", remove: true } ] as const) {
      const patch = weightHistoryPatch(state, action);
      expect(patch).not.toHaveProperty("targets");
      expect(patch?.profile.targetWeight).toBe(68);
      expect(patch?.profile.goal).toBe("lose");
    }
  });
});