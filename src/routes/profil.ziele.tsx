import { createFileRoute, Link } from '@tanstack/react-router';
import { ArrowLeft, Pencil, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Ring, Shell, macroColors } from '@/components/kk';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { DecimalInput } from '@/components/decimal-input';
import { useT } from '@/lib/i18n';
import { parseDecimal, useFormat } from '@/lib/format';
import { nutritionGoalEdit, nutritionLimits, type NutritionField } from '@/lib/nutrition-goals';
import { calcTargets, getState, setState, todayKey, useStore } from '@/lib/store';
import { useMounted } from '@/lib/utils';

export const Route = createFileRoute('/profil/ziele')({
  head: () => ({ meta: [
    { title: 'Ernährungsziele – Kalkumpel' },
    { name: 'description', content: 'Passe Deine täglichen Kalorien- und Nährstoffziele in Kalkumpel an.' },
    { property: 'og:title', content: 'Ernährungsziele – Kalkumpel' },
    { property: 'og:description', content: 'Deine Ernährungsziele bearbeiten und bewusst neu berechnen.' },
    { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' },
  ] }), component: NutritionGoals,
});
function NutritionGoals() {
  const t = useT(); const F = useFormat(); const mounted = useMounted();
  const targets = useStore(s => s.targets); const entries = useStore(s => s.entries); const profile = useStore(s => s.profile);
  const [field, setField] = useState<NutritionField | null>(null);
  const [draft, setDraft] = useState(''); const [error, setError] = useState(''); const [recalculate, setRecalculate] = useState(false);
  const labels = { kcal: t('kcalLabel'), protein: t('protein'), carbs: t('carbs'), fat: t('fat') };
  const fields = ['kcal', 'protein', 'carbs', 'fat'] as const;
  const totals = { kcal: 0, protein: 0, carbs: 0, fat: 0 };
  if (mounted) { const day = todayKey(); for (const e of entries.filter(e => e.date === day)) for (const key of fields) totals[key] += e[key]; }
  const candidate = field ? nutritionGoalEdit(targets, field, parseDecimal(draft)) : null;
  const generated = calcTargets(profile);
  const save = () => {
    if (!field || !mounted) return;
    const s = getState(); const next = nutritionGoalEdit(s.targets, field, parseDecimal(draft));
    if (!next) { setError(t('nutritionInvalid')); return; }
    setState({ targets: next }); setField(null); toast.success(t('saved'));
  };
  return <Shell>
    <header className="mb-7 flex items-center gap-3"><Button asChild variant="secondary" size="icon" className="h-11 w-11 shrink-0 rounded-full"><Link to="/einstellungen" aria-label={t('personalDetailsBack')}><ArrowLeft /></Link></Button><h1 className="text-2xl font-bold text-foreground">{t('nutritionGoalsTitle')}</h1></header>
    <div className="space-y-3">{fields.map(key => <section key={key} aria-label={labels[key]} className="flex items-center gap-4 rounded-lg border border-border bg-card p-4">
      <Ring value={Math.max(0, totals[key])} max={targets[key]} size={94} stroke={7} color={key === 'kcal' ? 'var(--foreground)' : macroColors[key]}><span className="text-lg font-bold text-foreground">{F.decimal(Math.max(0, totals[key]))}</span><span className="text-xs text-muted-foreground">{key === 'kcal' ? 'kcal' : 'g'}</span></Ring>
      <div className="min-w-0 flex-1"><h2 className="break-words text-base font-semibold text-foreground">{labels[key]}</h2><p className="mt-1 text-xl font-bold text-foreground">{F.decimal(targets[key])} <span className="text-sm font-medium text-muted-foreground">{key === 'kcal' ? 'kcal' : 'g'}</span></p><p className="mt-1 text-xs text-muted-foreground">{t('nutritionDailyGoal')}</p></div>
      <Button variant="ghost" size="icon" disabled={!mounted} className="shrink-0 text-primary" aria-label={t('personalEdit', { field: labels[key] })} onClick={() => { setDraft(F.decimal(targets[key], false)); setError(''); setField(key); }}><Pencil className="h-5 w-5" /></Button>
    </section>)}</div>
    <p className="mt-4 text-sm text-muted-foreground">{t('nutritionRingNote')}</p>
    <Button variant="outline" disabled={!mounted} onClick={() => setRecalculate(true)} className="mt-6 h-auto min-h-12 w-full whitespace-normal py-3"><RotateCcw className="shrink-0" />{t('recalc')}</Button>
    <Dialog open={field !== null} onOpenChange={v => { if (!v) setField(null); }}><DialogContent className="w-[calc(100%-2rem)] max-w-sm rounded-lg">
      <DialogTitle className="pr-5">{field ? t('personalEdit', { field: labels[field] }) : ''}</DialogTitle><DialogDescription>{t(field === 'kcal' ? 'nutritionAutoNote' : 'nutritionManualNote')}</DialogDescription>
      <form onSubmit={e => { e.preventDefault(); save(); }} className="space-y-4">
        <div className="flex items-center gap-3"><DecimalInput key={field} aria-label={field ? labels[field] : ''} value={Number.isFinite(parseDecimal(draft)) ? parseDecimal(draft) : null} nullable onInput={e => { setDraft(e.currentTarget.value); setError(''); }} onValueChange={() => {}} className="h-12 w-full min-w-0 rounded-lg border border-input bg-background px-3 text-xl text-foreground" /><span className="text-muted-foreground">{field === 'kcal' ? 'kcal' : 'g'}</span></div>
        {field && <p className="text-xs text-muted-foreground">{t('nutritionRange', { min: F.decimal(nutritionLimits[field].min), max: F.decimal(nutritionLimits[field].max), unit: field === 'kcal' ? 'kcal' : 'g' })}</p>}
        {candidate && <div aria-live="polite" className="space-y-2 border-y border-border py-3">{fields.filter(key => key !== field).map(key => <div key={key} className="flex justify-between gap-3 text-sm"><span>{labels[key]}</span><span className="font-semibold">{F.decimal(candidate[key])} {key === 'kcal' ? 'kcal' : 'g'}</span></div>)}</div>}
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <div className="grid grid-cols-2 gap-3"><Button type="button" variant="outline" onClick={() => setField(null)}>{t('cancel_w')}</Button><Button type="submit">{t('personalSave')}</Button></div>
      </form>
    </DialogContent></Dialog>
    <Dialog open={recalculate} onOpenChange={setRecalculate}><DialogContent className="w-[calc(100%-2rem)] max-w-sm rounded-lg"><DialogTitle className="pr-5">{t('recalc')}</DialogTitle><DialogDescription>{t('nutritionRecalcNote')}</DialogDescription>
      <div className="divide-y divide-border">{fields.map(key => <div key={key} className="flex justify-between gap-3 py-3 text-sm"><span>{labels[key]}</span><span className="font-semibold">{F.decimal(generated[key])} {key === 'kcal' ? 'kcal' : 'g'}</span></div>)}</div>
      <div className="grid grid-cols-2 gap-3"><Button variant="outline" onClick={() => setRecalculate(false)}>{t('cancel_w')}</Button><Button onClick={() => { setState({ targets: calcTargets(getState().profile) }); setRecalculate(false); toast.success(t('saved')); }}>{t('personalSave')}</Button></div>
    </DialogContent></Dialog>
  </Shell>;
}
