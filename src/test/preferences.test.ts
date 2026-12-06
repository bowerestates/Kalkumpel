import { describe, expect, it } from "vitest";
import { readPreferences, resolveAppearance } from "@/lib/preferences";
import { consentPreferenceProfile, healthPreferenceProfile, preferenceProfile } from "@/lib/preference-patches";
import { defaultProfile, calcTargets, type State } from "@/lib/store";
import { readDataConsent, readOnboardingDetails } from "@/lib/profile-details";
import { startBadgeWatcher } from "@/lib/badges";

describe("Preferences", () => {
  it("preserves the approved light default and resolves system appearance", () => {
    expect(readPreferences(undefined)).toEqual({ appearance: "light", badgeCelebrations: true, autoAdjustMacros: false });
    expect(resolveAppearance("system", true)).toBe("dark");
    expect(resolveAppearance("system", false)).toBe("light");
    expect(resolveAppearance("light", true)).toBe("light");
    expect(resolveAppearance("dark", false)).toBe("dark");
    expect(readPreferences({ appearance: "invalid" }).appearance).toBe("light");
  });
  it("persists preferences through validated existing profile JSON", () => {
    const p = preferenceProfile(defaultProfile, { appearance: "dark", badgeCelebrations: false, autoAdjustMacros: true });
    expect(readOnboardingDetails(JSON.parse(JSON.stringify(p.onboardingDetails)))?.preferences).toEqual({ appearance: "dark", badgeCelebrations: false, autoAdjustMacros: true });
    expect(calcTargets(p)).toEqual(calcTargets(defaultProfile));
  });
  it("never treats marketing as personalisation or grants storage consent", () => {
    const now = new Date("2026-10-22T20:59:00Z");
    const marketing = consentPreferenceProfile(defaultProfile, "marketing", true, now);
    expect(marketing.dataConsent?.storage).toBe(false);
    expect(marketing.dataConsent?.personalization).toBe(false);
    expect(marketing.dataConsent?.marketing).toBe(true);
    const personal = consentPreferenceProfile(marketing, "personalization", true, now);
    const withdrawn = consentPreferenceProfile(personal, "marketing", false, now);
    expect(readDataConsent(withdrawn.dataConsent)?.personalization).toBe(true);
    expect(readDataConsent(withdrawn.dataConsent)?.marketing).toBe(false);
    expect(withdrawn.dataConsent?.marketingUpdatedAt).toBe(now.toISOString());
  });
  it("edits health wishes without connection or calorie changes", () => {
    const p = healthPreferenceProfile(defaultProfile, { platform: "ios", syncWorkouts: true, connectionRequested: true, addBurnedCalories: true, rolloverCalories: true });
    expect(p.onboardingDetails?.healthSetup?.connectedPlatform).toBeNull();
    expect(readOnboardingDetails(p.onboardingDetails)?.healthSetup?.rolloverCalories).toBe(true);
    expect(calcTargets(p)).toEqual(calcTargets(defaultProfile));
  });
  it("keeps badge unlocks when celebrations are disabled", () => {
    let s: State = { reminders: { breakfast: { enabled: false, time: "08:30" }, lunch: { enabled: false, time: "12:30" }, snacks: { enabled: false, time: "16:00" }, dinner: { enabled: false, time: "19:00" }, endOfDay: { enabled: false, time: "21:00" } }, onboarded: true, plan: "none", lang: "de", profile: preferenceProfile(defaultProfile, { badgeCelebrations: false }), targets: calcTargets(defaultProfile), entries: [], weights: [], water: { "2026-10-22": 5000 }, badges: {} };
    startBadgeWatcher(() => s, patch => { s = { ...s, ...patch }; }, () => () => {});
    expect(s.badges?.['water1']).toBeDefined();
  });
});