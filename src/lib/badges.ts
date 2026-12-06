import { dayRing } from "./day-ring";
import { calcStreak, todayKey, waterTarget, type Entry, type State } from "./store";

/** Approved badge set (Gordon, 16 Oct 2026): 28 badges in 7 groups. Each group has its own accent colour token. */
export type BadgeGroup = "streak" | "meals" | "target" | "water" | "weight" | "fun" | "friends";
export type BadgeId =
  | "streak3" | "streak10" | "streak50" | "streak100" | "streak365" | "streak1000"
  | "meals5" | "meals50" | "meals500"
  | "target1" | "target7" | "target30"
  | "water1" | "water3" | "water10"
  | "lost0_5" | "lost2_5" | "lost5" | "lost10" | "lost20" | "finalForm"
  | "cleanSweep" | "greens" | "doppelganger" | "gremlin"
  | "invite1" | "invite3" | "invite10";

export interface BadgeDef { id: BadgeId; group: BadgeGroup; goal: number }

export const BADGES: BadgeDef[] = [
  { id: "streak3", group: "streak", goal: 3 }, { id: "streak10", group: "streak", goal: 10 },
  { id: "streak50", group: "streak", goal: 50 }, { id: "streak100", group: "streak", goal: 100 },
  { id: "streak365", group: "streak", goal: 365 }, { id: "streak1000", group: "streak", goal: 1000 },
  { id: "meals5", group: "meals", goal: 5 }, { id: "meals50", group: "meals", goal: 50 }, { id: "meals500", group: "meals", goal: 500 },
  { id: "target1", group: "target", goal: 1 }, { id: "target7", group: "target", goal: 7 }, { id: "target30", group: "target", goal: 30 },
  { id: "water1", group: "water", goal: 1 }, { id: "water3", group: "water", goal: 3 }, { id: "water10", group: "water", goal: 10 },
  { id: "lost0_5", group: "weight", goal: 0.5 }, { id: "lost2_5", group: "weight", goal: 2.5 }, { id: "lost5", group: "weight", goal: 5 },
  { id: "lost10", group: "weight", goal: 10 }, { id: "lost20", group: "weight", goal: 20 }, { id: "finalForm", group: "weight", goal: 1 },
  { id: "cleanSweep", group: "fun", goal: 1 }, { id: "greens", group: "fun", goal: 5 },
  { id: "doppelganger", group: "fun", goal: 1 }, { id: "gremlin", group: "fun", goal: 1 },
  { id: "invite1", group: "friends", goal: 1 }, { id: "invite3", group: "friends", goal: 3 }, { id: "invite10", group: "friends", goal: 10 },
];

export const GROUPS: BadgeGroup[] = ["streak", "meals", "target", "water", "weight", "fun", "friends"];
/** Groups whose tracking feature is not built yet (shown locked with "kommt bald"). */
export const COMING_SOON: BadgeGroup[] = [];

export const groupColor: Record<BadgeGroup, string> = {
  streak: "var(--badge-amber)", meals: "var(--badge-emerald)", target: "var(--badge-sky)",
  water: "var(--badge-blue)", weight: "var(--badge-gold)", fun: "var(--badge-violet)", friends: "var(--badge-rose)",
};

const GREENS = ["salat", "salad", "spinat", "spinach", "brokkoli", "broccoli", "gemüse", "vegetable", "veggie", "rucola", "grünkohl", "kale", "zucchini", "gurke", "cucumber", "paprika", "bohnen", "erbsen", "peas", "spargel", "asparagus", "mangold", "lauch", "kohl", "salad"];

const isMeal = (e: Entry) => !e.correction;
const norm = (s: string) => s.trim().toLowerCase();
const shift = (key: string, d: number) => { const x = new Date(`${key}T12:00:00`); x.setDate(x.getDate() + d); return todayKey(x); };

/** Longest run of consecutive calendar days in a set. */
export function longestRun(days: Set<string>): number {
  let best = 0;
  for (const d of days) {
    if (days.has(shift(d, -1))) continue;
    let n = 1; let k = d;
    while (days.has((k = shift(k, 1)))) n++;
    best = Math.max(best, n);
  }
  return best;
}

export type BadgeInput = Pick<State, "entries" | "weights" | "profile" | "targets"> & { water?: Record<string, number> | undefined; invites?: number | undefined };

/** Days on which the logged water reached the personal daily target. */
export const waterGoalDays = (s: Pick<BadgeInput, "water" | "profile">) =>
  Object.entries(s.water ?? {}).filter(([, ml]) => ml >= waterTarget(s.profile)).map(([d]) => d);

/** Current progress value per badge (compare against goal). Pure — tested in src/test/badges.test.ts. */
export function badgeProgress(s: BadgeInput, now = new Date()): Record<BadgeId, number> {
  const meals = s.entries.filter(isMeal);
  const byDay = new Map<string, Entry[]>();
  for (const e of s.entries) byDay.set(e.date, [...(byDay.get(e.date) ?? []), e]);

  // Streak: best of current streak and longest historical run.
  const streak = Math.max(calcStreak(s.entries, now), longestRun(new Set(meals.map((e) => e.date))));

  // Calorie target: day logged, within green ring and at least 80 % of the goal.
  const hitDays = new Set<string>();
  for (const [day, list] of byDay) {
    const kcal = list.reduce((a, e) => a + e.kcal, 0);
    if (list.some(isMeal) && kcal >= s.targets.kcal * 0.8 && dayRing(kcal, s.targets.kcal) === "green") hitDays.add(day);
  }
  const hitRun = longestRun(hitDays);

  const sortedW = [...s.weights].sort((a, b) => a.date.localeCompare(b.date));
  const startKg = sortedW[0]?.kg; const currentKg = sortedW.at(-1)?.kg;
  const lost = startKg !== undefined && currentKg !== undefined && s.profile.goal === "lose" ? Math.max(0, startKg - currentKg) : 0;
  const reached = currentKg !== undefined && sortedW.length > 1 && (s.profile.goal === "lose" ? currentKg <= s.profile.targetWeight : s.profile.goal === "gain" ? currentKg >= s.profile.targetWeight : Math.abs(currentKg - s.profile.targetWeight) < 0.5);

  const cleanSweep = [...byDay.values()].some((l) => ["breakfast", "lunch", "dinner"].every((m) => l.some((e) => isMeal(e) && e.meal === m)));
  const greenDays = new Set(meals.filter((e) => {
    const text = norm([e.name, ...(e.mealEvidence?.items.map((i) => i.name) ?? [])].join(" "));
    return GREENS.some((g) => text.includes(g));
  }).map((e) => e.date)).size;
  const doppel = meals.some((e) => (byDay.get(shift(e.date, 1)) ?? []).some((o) => isMeal(o) && norm(o.name) === norm(e.name) && norm(e.name) !== ""));
  const gremlin = meals.some((e) => e.createdAt !== undefined && new Date(e.createdAt).getHours() < 4);

  const wDays = waterGoalDays(s);
  const waterRun = longestRun(new Set(wDays));
  const waterAny = wDays.length > 0 ? 1 : 0;
  const inv = s.invites ?? 0;

  return {
    streak3: streak, streak10: streak, streak50: streak, streak100: streak, streak365: streak, streak1000: streak,
    meals5: meals.length, meals50: meals.length, meals500: meals.length,
    target1: hitDays.size > 0 ? 1 : 0, target7: hitRun, target30: hitRun,
    water1: waterAny, water3: waterRun, water10: waterRun,
    lost0_5: lost, lost2_5: lost, lost5: lost, lost10: lost, lost20: lost, finalForm: reached ? 1 : 0,
    cleanSweep: cleanSweep ? 1 : 0, greens: greenDays, doppelganger: doppel ? 1 : 0, gremlin: gremlin ? 1 : 0,
    invite1: inv, invite3: inv, invite10: inv,
  };
}

export function earnedIds(s: BadgeInput, now = new Date()): BadgeId[] {
  const p = badgeProgress(s, now);
  return BADGES.filter((b) => p[b.id] >= b.goal - 1e-9).map((b) => b.id);
}

/** Re-evaluates badges whenever the store changes. First run seeds earned badges silently (no pop-up flood for existing users). */
export function startBadgeWatcher(getState: () => State, setState: (p: Partial<State>) => void, subscribe: (l: () => void) => () => void) {
  let last: unknown[] = [];
  const run = () => {
    const s = getState();
    const sig = [s.entries, s.weights, s.profile, s.targets, s.water, s.invites];
    if (s.badges && sig.every((v, i) => v === last[i])) return;
    last = sig;
    const earned = earnedIds(s);
    const now = new Date().toISOString();
    if (!s.badges) { setState({ badges: Object.fromEntries(earned.map((id) => [id, now])), badgeQueue: [] }); return; }
    const fresh = earned.filter((id) => !s.badges![id]);
    if (!fresh.length) return;
    setState({ badges: { ...s.badges, ...Object.fromEntries(fresh.map((id) => [id, now])) }, badgeQueue: [...(s.badgeQueue ?? []), ...fresh] });
  };
  run();
  return subscribe(run);
}
