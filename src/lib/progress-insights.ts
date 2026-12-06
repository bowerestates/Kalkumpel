import { todayKey, type Entry, type Profile } from "./store";
import { ageFromBirthDate } from "./personal-details";

/** Local Monday–Sunday weeks; unlogged and future days are not zero-intake evidence. */
export function weeklyCalories(entries: Entry[], offset: number, now: Date) {
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  monday.setDate(monday.getDate() - (monday.getDay() + 6) % 7 - offset * 7);
  const today = todayKey(now);
  const days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(monday);
    date.setDate(date.getDate() + i);
    const key = todayKey(date);
    const matches = entries.filter(e => e.date === key && Number.isFinite(e.kcal));
    const future = key > today;
    // Signed corrections count once with the day's meals; never show negative intake.
    const kcal = !future && matches.length ? Math.max(0, matches.reduce((sum, e) => sum + e.kcal, 0)) : null;
    return { key, date, kcal, future };
  });
  const logged = days.filter(d => d.kcal !== null);
  const total = logged.reduce((sum, d) => sum + (d.kcal ?? 0), 0);
  return { days, loggedDays: logged.length, average: logged.length ? total / logged.length : null };
}

export type BmiCategory = "under" | "standard" | "over" | "high";
export const bmiCategory = (value: number): BmiCategory => value < 18.5 ? "under" : value < 25 ? "standard" : value < 30 ? "over" : "high";
/** Equal-width adult bands with piecewise linear positioning; extremes clamp to the bar. */
export function bmiPosition(value: number) {
  const boundaries = [10, 18.5, 25, 30, 40];
  const band = Math.min(3, Math.max(0, boundaries.findIndex((b, i) => i > 0 && value < b) - 1));
  if (value >= 40) return 100;
  const low = boundaries[band] ?? 10, high = boundaries[band + 1] ?? 18.5;
  return Math.max(0, Math.min(100, (band + (value - low) / (high - low)) * 25));
}
export function adultBmi(profile: Profile, now: Date) {
  const birthDate = profile.onboardingDetails?.birthDate;
  const age = birthDate ? ageFromBirthDate(birthDate, now) : profile.age;
  if (age === null || !Number.isFinite(age) || age < 18 || age > 100) return null;
  if (!Number.isFinite(profile.weight) || profile.weight < 20 || profile.weight > 400 || !Number.isFinite(profile.height) || profile.height < 100 || profile.height > 250) return null;
  const value = profile.weight / (profile.height / 100) ** 2;
  return { value, category: bmiCategory(value), position: bmiPosition(value) };
}