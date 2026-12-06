import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Check, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PrimaryButton } from "@/components/kk";
import { useFormat } from "@/lib/format";
import { DecimalInput } from "@/components/decimal-input";
import { useT } from "@/lib/i18n";
import { useStore } from "@/lib/store";
import { scoreMeal } from "@/lib/meal-ai.functions";
import { evidenceFingerprint, scoreIsCurrent, type MealEvidence, type SavedMealScore } from "@/lib/meal-score";

export function MealScoreCard({ score, current, busy, error, onRecalculate }: {
  score: SavedMealScore | null; current: boolean; busy: boolean; error: string | null; onRecalculate: () => void;
}) {
  const t = useT();
  const F = useFormat();
  const result = score?.result;
  return <section className="rounded-lg border border-border bg-card p-4" aria-label={t("mealScoreTitle")} aria-live="polite">
    <div className="flex items-start justify-between gap-3">
      <div><h2 className="font-semibold text-foreground">{t("mealScoreTitle")}</h2><p className="mt-1 text-xs text-muted-foreground">{t("scoreEstimated")}</p></div>
      {result?.score != null && <p className={current ? "text-3xl font-bold text-primary" : "text-3xl font-bold text-muted-foreground"}>{F.num(result.score)}<span className="text-sm font-normal"> / 10</span></p>}
    </div>
    {!current && result && <p className="mt-3 text-sm text-muted-foreground">{t("scoreOutdated")}</p>}
    {busy && <p className="mt-3 text-sm text-muted-foreground">{t("scorePending")}</p>}
    {error && <p className="mt-3 break-words text-sm text-muted-foreground">{error}</p>}
    {current && result && <>
      {result.score === null && <p className="mt-3 font-medium text-foreground">{t("scoreInsufficient")}</p>}
      <p className="mt-3 text-sm text-foreground">{result.explanation}</p>
      {result.score === null && <p className="mt-2 text-sm text-muted-foreground">{t("scoreConfirm")}</p>}
      <details className="mt-3 text-sm text-foreground"><summary className="cursor-pointer font-medium">{t("scoreWhy")}</summary>
        <p className="mt-3 text-xs text-muted-foreground">{t("scoreConfidence")}: {t(result.confidence === "low" ? "scoreLow" : result.confidence === "medium" ? "scoreMedium" : "scoreHigh")}</p>
        <ul className="mt-2 space-y-2">{result.positives.map((positive, i) => <li key={i} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />{positive}</li>)}</ul>
        {result.suggestion && <div className="mt-3"><p className="font-medium text-primary">{t("scoreIdea")}</p><p className="mt-1">{result.suggestion}</p></div>}
      </details>
    </>}
    {!busy && !current && <Button type="button" variant="ghost" className="mt-2 px-0 text-primary" onClick={onRecalculate}><RefreshCw className="h-4 w-4" />{t("scoreRecalculate")}</Button>}
    <p className="mt-4 text-xs leading-relaxed text-muted-foreground">{t("scoreNote")}</p>
  </section>;
}

export function MealScoreReview({ evidence: initial, score: initialScore = null, onSave, onBack, saved = false }: {
  evidence: MealEvidence; score?: SavedMealScore | null; onSave: (evidence: MealEvidence, score: SavedMealScore | null) => void; onBack: () => void; saved?: boolean;
}) {
  const t = useT();
  const F = useFormat();
  const lang = useStore(s => s.lang);
  const run = useServerFn(scoreMeal);
  const [evidence, setEvidence] = useState(initial);
  const [score, setScore] = useState(initialScore);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [edited, setEdited] = useState(false);
  const generation = useRef(0);
  const latest = useRef(evidence);
  latest.current = evidence;
  const fingerprint = evidenceFingerprint(evidence);
  const current = scoreIsCurrent(score, evidence);
  const lastStarted = useRef<string | null>(null);
  useEffect(() => {
    // Opening a saved meal is read-only: no AI call until a relevant edit or explicit request.
    if ((saved && !edited && attempt === 0) || current) return;
    const key = `${fingerprint}:${attempt}`;
    if (lastStarted.current === key) return;
    const id = ++generation.current;
    const timer = setTimeout(() => {
      lastStarted.current = key;
      setBusy(true); setError(null);
      run({ data: { evidence: latest.current, lang } }).then(response => {
        if (id !== generation.current || evidenceFingerprint(latest.current) !== fingerprint) return;
        setBusy(false);
        if (response.ok) setScore({ result: response.result, fingerprint, status: "valid", language: lang });
        else setError(t("scoreUnavailable"));
      }).catch(() => { if (id === generation.current) setError(t("scoreUnavailable")); })
        .finally(() => { if (id === generation.current) setBusy(false); });
    }, 650);
    return () => { clearTimeout(timer); generation.current++; };
  }, [fingerprint, attempt, edited, saved, current, lang, run]);
  const update = (next: MealEvidence) => {
    setEvidence(next); setEdited(true); setError(null);
    setScore(previous => previous ? { ...previous, status: "outdated" } : null);
  };
  const portion = evidence.items.reduce((sum, item) => sum + (item.grams ?? 0), 0);
  const input = "w-full rounded-lg border border-border bg-card px-3 py-3 text-foreground outline-none focus:border-primary";
  return <div className="space-y-4">
    <label className="block text-sm text-muted-foreground">{t("foodName")}<input className={`${input} mt-1`} value={evidence.name} onChange={e => update({ ...evidence, name: e.target.value })} /></label>
    <label className="block text-sm text-muted-foreground">{t("ingredients")}<textarea className={`${input} mt-1`} rows={2} value={evidence.ingredients} placeholder={t("ingredientsHint")} onChange={e => update({ ...evidence, ingredients: e.target.value })} /></label>
    <label className="block text-sm text-muted-foreground">{t("totalPortion")}<DecimalInput className={`${input} mt-1`} value={portion || null} onValueChange={value => {
      const amount = value ?? 0;
      const ratio = portion > 0 ? amount / portion : 1;
      const nutrition = Object.fromEntries(Object.entries(evidence.nutrition).map(([k, v]) => [k, v === null ? null : Math.round(v * ratio * 100) / 100])) as MealEvidence["nutrition"];
      update({ ...evidence, nutrition, items: portion > 0 ? evidence.items.map(item => ({ ...item, grams: item.grams === null ? null : item.grams * ratio })) : [{ name: evidence.name, grams: amount }] });
    }} /></label>
    <div className="grid grid-cols-2 gap-3">{(["kcal", "protein", "carbs", "fat"] as const).map(k => <label key={k} className="text-xs text-muted-foreground">{t(k)}<DecimalInput className={`${input} mt-1`} nullable value={evidence.nutrition[k]} onValueChange={value => update({ ...evidence, nutrition: { ...evidence.nutrition, [k]: value } })} /></label>)}</div>
    <MealScoreCard score={score} current={current} busy={busy} error={error} onRecalculate={() => setAttempt(n => n + 1)} />
    <PrimaryButton disabled={!evidence.name.trim()} onClick={() => onSave(evidence, current ? score : null)}>{t(saved ? "saveBtn" : "addToLog")}</PrimaryButton>
    <Button variant="ghost" className="w-full" onClick={onBack}>{t("back")}</Button>
  </div>;
}