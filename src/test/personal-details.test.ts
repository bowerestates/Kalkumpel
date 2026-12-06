import { describe, expect, it } from "vitest";
import { ageFromBirthDate, personalDetailsPatch } from "@/lib/personal-details";
import { defaultProfile, getState, type State } from "@/lib/store";
import { readOnboardingDetails } from "@/lib/profile-details";

const now = new Date(2026, 9, 22, 12);
const state = (): State => ({ ...getState(), profile: { ...defaultProfile }, targets: { kcal: 2150, protein: 130, carbs: 250, fat: 65 }, weights: [{ date: "2026-10-21", kg: 75 }, { date: "2026-10-22", kg: 74 }] });
describe("Personal Details", () => {
  it("records current weight once per local day without changing any nutrition target", () => {
    const s = state(); const patch = personalDetailsPatch(s, "weight", 73.5, now);
    expect({ ...s, ...patch }.targets).toEqual({ kcal: 2150, protein: 130, carbs: 250, fat: 65 });
    expect(patch?.weights).toEqual([{ date: "2026-10-21", kg: 75 }, { date: "2026-10-22", kg: 73.5 }]);
    expect(patch?.profile?.weight).toBe(73.5);
  });
  it("saves target weight independently of the current weight and calorie target", () => {
    const s = state(); const next = { ...s, ...personalDetailsPatch(s, "targetWeight", 65, now) };
    expect(next.profile.targetWeight).toBe(65); expect(next.profile.weight).toBe(75); expect(next.targets.kcal).toBe(2150);
  });
  it("derives age from the full birthday before and on the birthday", () => {
    expect(ageFromBirthDate("1995-10-23", now)).toBe(30);
    expect(ageFromBirthDate("1995-10-22", now)).toBe(31);
    expect(ageFromBirthDate("1995-02-29", now)).toBeNull();
    expect(ageFromBirthDate("2027-01-01", now)).toBeNull();
  });
  it("preserves onboarding answers and consent when editing birth date", () => {
    const s = state(); s.profile.onboardingDetails = { birthDate: "1996-01-01", workouts: "mid", source: "friends", triedOtherApps: false, obstacle: "busy", accomplishment: "energy", weightUnit: "lbs", weeklyKg: 0.6 };
    const patch = personalDetailsPatch(s, "birthDate", "1995-10-22", now);
    expect(patch?.profile?.age).toBe(31);
    expect(patch?.profile?.onboardingDetails).toEqual({ ...s.profile.onboardingDetails, birthDate: "1995-10-22" });
    expect(patch?.targets).toBeUndefined();
  });
  it("persists a step preference through the validated account JSON without inventing a birthday", () => {
    const patch = personalDetailsPatch(state(), "dailyStepGoal", 8000, now);
    expect(readOnboardingDetails(JSON.parse(JSON.stringify(patch?.profile?.onboardingDetails)))?.dailyStepGoal).toBe(8000);
    expect(patch?.profile?.onboardingDetails?.birthDate).toBeUndefined();
    expect(patch?.targets).toBeUndefined();
  });
  it("validates weight, height, age and whole-number step boundaries", () => {
    for (const v of [19.9, 400.1, NaN]) expect(personalDetailsPatch(state(), "weight", v, now)).toBeNull();
    for (const v of [99, 251]) expect(personalDetailsPatch(state(), "height", v, now)).toBeNull();
    expect(personalDetailsPatch(state(), "height", 180, now)?.profile?.height).toBe(180);
    expect(personalDetailsPatch(state(), "birthDate", "2020-01-01", now)).toBeNull();
    for (const v of [-1, 1.5, 100001]) expect(personalDetailsPatch(state(), "dailyStepGoal", v, now)).toBeNull();
  });
  it("requires a minimum age of 18 for birth-date edits", () => {
    expect(personalDetailsPatch(state(), "birthDate", "2008-10-23", now)).toBeNull(); // 17, day before 18th birthday
    expect(personalDetailsPatch(state(), "birthDate", "2008-10-22", now)?.profile?.age).toBe(18);
  });
  it("saves gender without granting permissions or changing targets", () => {
    const patch = personalDetailsPatch(state(), "gender", "diverse", now);
    expect(patch?.profile?.gender).toBe("diverse"); expect(patch?.targets).toBeUndefined();
    expect(personalDetailsPatch(state(), "gender", "other", now)).toBeNull();
  });
});