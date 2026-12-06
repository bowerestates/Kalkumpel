import type { State, WeightLog } from "./store";

export function weightSummary(weights: WeightLog[]) {
  const sorted = [...weights].sort((a, b) => a.date.localeCompare(b.date));
  const first = sorted[0];
  const latest = sorted.at(-1);
  return { sorted, first, latest, change: first && latest && sorted.length > 1 ? latest.kg - first.kg : null };
}

/** A weigh-in only changes weights and the latest profile weight, never targets. */
export function weightHistoryPatch(state: Pick<State, "weights" | "profile">, action: { date: string; kg: number } | { date: string; remove: true }) {
  if (!("remove" in action) && (!Number.isFinite(action.kg) || action.kg < 20 || action.kg > 400)) return null;
  const weights = state.weights.filter(w => w.date !== action.date);
  if (!("remove" in action)) weights.push({ date: action.date, kg: action.kg });
  const summary = weightSummary(weights);
  return { weights: summary.sorted, profile: summary.latest ? { ...state.profile, weight: summary.latest.kg } : state.profile };
}