import { describe, expect, it } from "vitest";
import { readDataConsent, readOnboardingDetails } from "@/lib/profile-details";

describe("Profile detail persistence", () => {
  it("preserves a declined optional consent without assuming permission", () => {
    expect(readDataConsent({ version: "profile-storage-v1", storage: true, personalization: false, updatedAt: "2026-10-11T01:55:00.000Z" })?.personalization).toBe(false);
    expect(readDataConsent({})).toBeUndefined();
  });
  it("preserves provided answers and rejects invalid values", () => {
    const value = { birthDate: "1995-01-01", workouts: "mid", source: "friends", triedOtherApps: false, obstacle: "busy", accomplishment: "energy", weightUnit: "lbs", weeklyKg: 0.6 };
    expect(readOnboardingDetails(value)).toEqual(value);
    expect(readOnboardingDetails({ ...value, weeklyKg: -1 })).toBeUndefined();
  });
});