import { z } from "zod";
import { healthSetupSchema } from "./health-setup";
import { preferencesSchema } from "./preferences";

export const onboardingDetailsSchema = z.object({
  birthDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  dailyStepGoal: z.number().int().min(0).max(100000).optional(),
  workouts: z.enum(["low", "mid", "high"]).nullable(),
  source: z.string().max(40).nullable(),
  triedOtherApps: z.boolean().nullable(),
  obstacle: z.string().max(40).nullable(),
  accomplishment: z.string().max(40).nullable(),
  weightUnit: z.enum(["kg", "lbs"]),
  weeklyKg: z.number().min(0).max(5).optional(),
  healthSetup: healthSetupSchema.optional(),
  preferences: preferencesSchema.optional(),
});
export const dataConsentSchema = z.object({
  version: z.literal("profile-storage-v1"),
  storage: z.boolean(),
  personalization: z.boolean(),
  updatedAt: z.string().datetime(),
  marketing: z.boolean().optional(),
  marketingUpdatedAt: z.string().datetime().optional(),
});
export type OnboardingDetails = z.infer<typeof onboardingDetailsSchema>;
export type DataConsent = z.infer<typeof dataConsentSchema>;
export const readOnboardingDetails = (value: unknown) => onboardingDetailsSchema.safeParse(value).data;
export const readDataConsent = (value: unknown) => dataConsentSchema.safeParse(value).data;