import type { Profile } from "./store";
import { emptyHealthSetup, healthSetupSchema, type HealthSetup } from "./health-setup";
import { readPreferences, preferencesSchema, type Preferences } from "./preferences";

const detailsFor = (profile: Profile) => profile.onboardingDetails ?? { workouts: null, source: null, triedOtherApps: null, obstacle: null, accomplishment: null, weightUnit: "kg" as const };

export function preferenceProfile(profile: Profile, patch: Partial<Preferences>): Profile {
  const details = detailsFor(profile);
  const preferences = preferencesSchema.parse({ ...readPreferences(details.preferences), ...patch });
  return { ...profile, onboardingDetails: { ...details, preferences } };
}

export function healthPreferenceProfile(profile: Profile, patch: Partial<HealthSetup>): Profile {
  const details = detailsFor(profile);
  const healthSetup = healthSetupSchema.parse({ ...(details.healthSetup ?? emptyHealthSetup()), ...patch, connectedPlatform: null });
  return { ...profile, onboardingDetails: { ...details, healthSetup } };
}

export function consentPreferenceProfile(profile: Profile, field: "marketing" | "personalization", enabled: boolean, now: Date): Profile {
  const stamp = now.toISOString();
  const consent = profile.dataConsent ?? { version: "profile-storage-v1" as const, storage: false, personalization: false, updatedAt: stamp };
  return { ...profile, dataConsent: { ...consent, [field]: enabled, updatedAt: stamp, ...(field === "marketing" ? { marketingUpdatedAt: stamp } : {}) } };
}