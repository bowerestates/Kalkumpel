import { z } from "zod";

export type HealthPlatform = "ios" | "android";
export const healthSetupSchema = z.object({
  version: z.literal("health-setup-v1"),
  platform: z.enum(["ios", "android"]).nullable(),
  addBurnedCalories: z.boolean(),
  syncWorkouts: z.boolean(),
  connectionRequested: z.boolean(),
  connectedPlatform: z.null(),
  rolloverCalories: z.boolean(),
});
export type HealthSetup = z.infer<typeof healthSetupSchema>;
export const emptyHealthSetup = (platform: HealthPlatform | null = null): HealthSetup => ({
  version: "health-setup-v1", platform, addBurnedCalories: false,
  syncWorkouts: false, connectionRequested: false, connectedPlatform: null, rolloverCalories: false,
});
export function detectHealthPlatform(userAgent: string, touchPoints = 0): HealthPlatform | null {
  if (/android/i.test(userAgent)) return "android";
  if (/iphone|ipad|ipod/i.test(userAgent) || (/macintosh/i.test(userAgent) && touchPoints > 1)) return "ios";
  return null;
}
// These are future preferences only. No budget or OS permission is changed here.
export const HEALTH_ROLLOVER_LIMIT = 200;