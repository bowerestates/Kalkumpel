import { useSyncExternalStore } from "react";
import { storedEvidence, storedScore, type MealEvidence, type SavedMealScore } from "./meal-score";
import type { OnboardingDetails, DataConsent } from "./profile-details";
import { defaultReminders, readReminders, type ReminderPreferences } from "./reminders";

export type Goal = "lose" | "gain" | "maintain";
export type Gender = "female" | "male" | "diverse";
export type Activity = "sedentary" | "light" | "moderate" | "active" | "very";
export type Diet = "none" | "vegetarian" | "vegan" | "pescetarian" | "lowcarb";
export type Pace = "slow" | "normal" | "fast";
export type Meal = "breakfast" | "lunch" | "dinner" | "snacks";
export type Lang = "de" | "en";

export interface Profile {
  name: string;
  goal: Goal;
  gender: Gender;
  age: number;
  height: number;
  weight: number;
  targetWeight: number;
  activity: Activity;
  diet: Diet;
  pace: Pace;
  weeklyKg?: number | undefined;
  onboardingDetails?: OnboardingDetails | undefined;
  dataConsent?: DataConsent | undefined;
}

export interface Targets {
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface Entry {
  id: string;
  date: string;
  meal: Meal;
  name: string;
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  correction?: boolean;
  photoPath?: string | null;
  mealEvidence?: MealEvidence | null;
  mealScore?: SavedMealScore | null;
  /** Epoch ms when the entry was first saved on this device (used by the Gremlin badge). */
  createdAt?: number;
}

export interface WeightLog {
  date: string;
  kg: number;
}

export interface State {
  reminders: ReminderPreferences;
  onboarded: boolean;
  plan: "none" | "weekly" | "monthly" | "yearly";
  lang: Lang;
  profile: Profile;
  targets: Targets;
  entries: Entry[];
  weights: WeightLog[];
  /** Earned badges: id → ISO unlock date. Undefined until the first evaluation (seeded silently). */
  badges?: Record<string, string>;
  /** Newly unlocked badges waiting for the celebration pop-up. */
  badgeQueue?: string[];
  /** Water drunk per local calendar day (YYYY-MM-DD → ml). Device-only for now. */
  water?: Record<string, number>;
  /** Friends who joined with this account's invite link (from the account). */
  invites?: number;
  /** Personal invite code (from the account; absent for guests). */
  inviteCode?: string | undefined;
}

export const defaultProfile: Profile = {
  name: "",
  goal: "lose",
  gender: "female",
  age: 30,
  height: 170,
  weight: 75,
  targetWeight: 68,
  activity: "light",
  diet: "none",
  pace: "normal",
};

const activityFactor: Record<Activity, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very: 1.9,
};
const paceDelta: Record<Pace, number> = { slow: 250, normal: 500, fast: 750 };

const defaultState: State = {
  reminders: defaultReminders,
  onboarded: false,
  plan: "none",
  lang: "de",
  profile: defaultProfile,
  targets: calcTargets(defaultProfile),
  entries: [],
  weights: [],
};

const KEY = "kalkumpel-state-v1";
let state: State = defaultState;
const listeners = new Set<() => void>();

export function hydrateStore() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      state = { ...defaultState, ...JSON.parse(raw) };
      state.reminders = readReminders(state.reminders);
      state.entries = state.entries.map((entry) => ({ ...entry, mealEvidence: storedEvidence(entry.mealEvidence), mealScore: storedScore(entry.mealScore) }));
    }
  } catch {
    /* ignore */
  }
  listeners.forEach((l) => l());
}

export function setState(update: Partial<State> | ((s: State) => Partial<State>)) {
  const patch = typeof update === "function" ? update(state) : update;
  if (patch.entries) {
    const known = new Set(state.entries.map((e) => e.id));
    // Stamp only small user additions; bulk loads (account sync) keep no time so badges are never guessed.
    if (patch.entries.filter((e) => !known.has(e.id)).length <= 3)
      patch.entries = patch.entries.map((e) => (e.createdAt === undefined && !known.has(e.id) ? { ...e, createdAt: Date.now() } : e));
  }
  state = { ...state, ...patch };
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* ignore */
  }
  listeners.forEach((l) => l());
}

export function resetStore() {
  setState(defaultState);
}

export function useStore<T>(selector: (s: State) => T): T {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => selector(state),
    () => selector(defaultState),
  );
}

/** Local calendar day (YYYY-MM-DD). Uses the device's time zone, not UTC, so late-evening/early-morning meals land on the right day. */
export const todayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export function calcTargets(p: Profile): Targets {
  const base = 10 * p.weight + 6.25 * p.height - 5 * p.age;
  const bmr = p.gender === "male" ? base + 5 : p.gender === "female" ? base - 161 : base - 78;
  const tdee = bmr * activityFactor[p.activity];
  let kcal = tdee;
  // 1 kg body weight ≈ 7700 kcal → weekly kg × 1100 kcal/day
  const delta = p.weeklyKg ? p.weeklyKg * 1100 : paceDelta[p.pace];
  if (p.goal === "lose") kcal -= delta;
  if (p.goal === "gain") kcal += delta;
  kcal = Math.max(1200, Math.round(kcal / 10) * 10);
  const protein = Math.round(p.weight * (p.goal === "gain" ? 2 : p.goal === "lose" ? 1.8 : 1.6));
  const fatShare = p.diet === "lowcarb" ? 0.4 : 0.28;
  const fat = Math.round((kcal * fatShare) / 9);
  const carbs = Math.max(0, Math.round((kcal - protein * 4 - fat * 9) / 4));
  return { kcal, protein, carbs, fat };
}

/** Days in a row with at least one entry. Grace: a single missed day (24 h) between logged days
 * does not break the streak (it isn't counted); two missed days in a row end it.
 * Today not yet logged never breaks the streak. */
export function calcStreak(entries: Entry[], now = new Date()): number {
  const days = new Set(entries.map((e) => e.date));
  let streak = 0;
  const d = new Date(now);
  if (!days.has(todayKey(d))) d.setDate(d.getDate() - 1);
  while (true) {
    if (days.has(todayKey(d))) { streak++; d.setDate(d.getDate() - 1); continue; }
    if (streak === 0) break;
    const prev = new Date(d); prev.setDate(prev.getDate() - 1);
    if (!days.has(todayKey(prev))) break;
    d.setDate(d.getDate() - 1);
  }
  return streak;
}

/** Weigh-ins within the last `days` calendar days (inclusive of today); null = all. Sorted by date. */
export function weightsInPeriod(weights: WeightLog[], days: number | null, now = new Date()): WeightLog[] {
  const sorted = [...weights].sort((a, b) => a.date.localeCompare(b.date));
  if (days === null) return sorted;
  const from = new Date(now); from.setDate(from.getDate() - (days - 1));
  const key = todayKey(from);
  return sorted.filter((w) => w.date >= key);
}

/** Personal daily water target: 35 ml per kg body weight, at least 2,0 L, rounded to 50 ml. */
export const waterTarget = (p: Pick<Profile, "weight">) => Math.max(2000, Math.round((p.weight * 35) / 50) * 50);

export const uid = () => crypto.randomUUID();

export const getState = () => state;
export function subscribeStore(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

/** Guided pace based on current weight, height and target.
 * Loss: recommended ≈0.75 % body weight/week (slow <0.5 %, fast >1 %).
 * Gain: recommended ≈0.25 %/week (slow <0.15 %, fast >0.4 %).
 * Lower the recommendation when the target BMI is close to underweight (<20). */
export function paceGuide(p: Profile) {
  const lose = p.goal !== "gain";
  const pct = lose ? { slow: 0.005, rec: 0.0075, fast: 0.01 } : { slow: 0.0015, rec: 0.0025, fast: 0.004 };
  const bmiTarget = p.targetWeight / (p.height / 100) ** 2;
  const damp = lose && bmiTarget < 20 ? 0.7 : 1;
  const r = (x: number) => Math.round(x * 10) / 10;
  const slowMax = r(p.weight * pct.slow * damp);
  const rec = Math.max(0.1, r(p.weight * pct.rec * damp));
  const fastMin = r(p.weight * pct.fast * damp);
  const min = 0.1;
  const max = lose ? Math.max(1.5, r(p.weight * 0.015)) : 1;
  const classify = (kg: number): Pace => (kg < slowMax ? "slow" : kg > fastMin ? "fast" : "normal");
  return { rec, min, max, classify };
}
