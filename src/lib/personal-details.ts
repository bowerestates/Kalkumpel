import type { Profile, State } from "./store";
import { todayKey } from "./store";

export const MIN_AGE = 18;

export type PersonalField = "weight" | "height" | "targetWeight" | "birthDate" | "gender" | "dailyStepGoal";

/** Validated local calendar birthday; no UTC parsing or guessed birthday for old profiles. */
export function ageFromBirthDate(value: string, now: Date): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [y, m, d] = value.split("-").map(Number);
  if (y === undefined || m === undefined || d === undefined) return null;
  const date = new Date(y, m - 1, d);
  if (date.getFullYear() !== y || date.getMonth() !== m - 1 || date.getDate() !== d || date > now) return null;
  return now.getFullYear() - y - (now.getMonth() + 1 < m || (now.getMonth() + 1 === m && now.getDate() < d) ? 1 : 0);
}

/** Commits one field without changing calorie/macronutrient targets or unrelated answers. */
export function personalDetailsPatch(state: State, field: PersonalField, value: string | number, now: Date): Partial<State> | null {
  const profile: Profile = { ...state.profile };
  if (field === "gender") {
    if (value !== "female" && value !== "male" && value !== "diverse") return null;
    profile.gender = value;
  } else if (field === "birthDate" || field === "dailyStepGoal") {
    const details = profile.onboardingDetails ?? { workouts: null, source: null, triedOtherApps: null, obstacle: null, accomplishment: null, weightUnit: "kg" as const };
    if (field === "birthDate") {
      if (typeof value !== "string") return null;
      const age = ageFromBirthDate(value, now);
      if (age === null || age < MIN_AGE || age > 100) return null;
      profile.age = age;
      profile.onboardingDetails = { ...details, birthDate: value };
    } else {
      if (typeof value !== "number" || !Number.isInteger(value) || value < 0 || value > 100000) return null;
      profile.onboardingDetails = { ...details, dailyStepGoal: value };
    }
  } else {
    if (typeof value !== "number" || !Number.isFinite(value)) return null;
    const [min, max] = field === "height" ? [100, 250] : [20, 400];
    if (value < min || value > max) return null;
    profile[field] = value;
    if (field === "weight") {
      const date = todayKey(now);
      const weights = [...state.weights.filter(w => w.date !== date), { date, kg: value }].sort((a, b) => a.date.localeCompare(b.date));
      // Profile always reflects the latest dated weigh-in, including imported future entries.
      profile.weight = weights.at(-1)?.kg ?? value;
      return { profile, weights };
    }
  }
  return { profile };
}