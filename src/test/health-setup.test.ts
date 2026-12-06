import { describe, expect, it } from "vitest";
import { detectHealthPlatform, emptyHealthSetup, healthSetupSchema, HEALTH_ROLLOVER_LIMIT } from "@/lib/health-setup";
import { readOnboardingDetails } from "@/lib/profile-details";
import { calcTargets, defaultProfile } from "@/lib/store";

describe("Optional native health preparation", () => {
  it("adapts to iPhone, Android and touch iPad, not desktop Macs", () => {
    expect(detectHealthPlatform("iPhone")).toBe("ios");
    expect(detectHealthPlatform("Android")).toBe("android");
    expect(detectHealthPlatform("Macintosh", 5)).toBe("ios");
    expect(detectHealthPlatform("Macintosh", 0)).toBeNull();
  });
  it("skipping resets all preferences and never records a connection", () => {
    expect(emptyHealthSetup("ios")).toEqual({ version: "health-setup-v1", platform: "ios", addBurnedCalories: false, syncWorkouts: false, connectionRequested: false, connectedPlatform: null, rolloverCalories: false });
  });
  it("rejects a claimed native connection from web preparation", () => {
    expect(healthSetupSchema.safeParse({ ...emptyHealthSetup(), connectedPlatform: "ios" }).success).toBe(false);
  });
  it("retains preparation in the existing owner-profile details without changing targets", () => {
    const healthSetup = { ...emptyHealthSetup("android"), addBurnedCalories: true, syncWorkouts: true, connectionRequested: true, rolloverCalories: true };
    const details = { birthDate: "1995-01-01", workouts: null, source: null, triedOtherApps: null, obstacle: null, accomplishment: null, weightUnit: "kg", healthSetup };
    expect(readOnboardingDetails(JSON.parse(JSON.stringify(details)))?.healthSetup).toEqual(healthSetup);
    expect(calcTargets({ ...defaultProfile, onboardingDetails: readOnboardingDetails(details) })).toEqual(calcTargets(defaultProfile));
  });
  it("keeps the future rollover maximum at 200 kcal", () => { expect(HEALTH_ROLLOVER_LIMIT).toBe(200); });
});