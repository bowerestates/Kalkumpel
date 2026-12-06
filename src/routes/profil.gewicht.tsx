import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, CalendarDays, Images, Pencil, Plus, Scale, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { photoCountsByWeightDate, unlinkWeightDate } from "@/lib/progress-photos";
import { toast } from "sonner";
import { Shell } from "@/components/kk";
import { Button } from "@/components/ui/button";
import { DecimalInput } from "@/components/decimal-input";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useT } from "@/lib/i18n";
import { calendarDate, parseDecimal, useFormat } from "@/lib/format";
import { getState, setState, todayKey, useStore, type WeightLog } from "@/lib/store";
import { useMounted } from "@/lib/utils";
import { weightHistoryPatch, weightSummary } from "@/lib/weight-history";

export const Route = createFileRoute("/profil/gewicht")({
  head: () => ({ meta: [
    { title: "Gewichtshistorie – Kalkumpel" },
    { name: "description", content: "Deine echten Gewichtseinträge ansehen, ergänzen und bearbeiten – ohne Deine Ernährungsziele zu ändern." },
    { property: "og:title", content: "Gewichtshistorie – Kalkumpel" },
    { property: "og:description", content: "Letztes Wiegen, Gewichtsveränderung und Deine gespeicherten Einträge." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: WeightHistory,
});

function WeightHistory() {
  const t = useT(); const F = useFormat(); const mounted = useMounted();
  const weights = useStore(s => s.weights);
  const profileWeight = useStore(s => s.profile.weight);
  const { sorted, first, latest, change } = weightSummary(weights);
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState(""); const [error, setError] = useState("");
  const [deleting, setDeleting] = useState<WeightLog | null>(null);
  const [photoCounts, setPhotoCounts] = useState<Record<string, number>>({});
  useEffect(() => { photoCountsByWeightDate().then(setPhotoCounts).catch(() => {}); }, []);
  const open = (entry?: WeightLog) => {
    if (!mounted) return;
    setEditing(entry?.date ?? todayKey()); setDraft(F.decimal(entry?.kg ?? latest?.kg ?? profileWeight, false)); setError("");
  };
  const save = () => {
    if (!editing || !mounted) return;
    const patch = weightHistoryPatch(getState(), { date: editing, kg: parseDecimal(draft) });
    if (!patch) { setError(t("invalidWeight")); return; }
    setState(patch); setEditing(null); toast.success(t("saved"));
  };
  const remove = () => {
    if (!deleting) return;
    const patch = weightHistoryPatch(getState(), { date: deleting.date, remove: true });
    if (patch) setState(patch);
    if (photoCounts[deleting.date]) { void unlinkWeightDate(deleting.date); setPhotoCounts(c => { const n = { ...c }; delete n[deleting.date]; return n; }); }
    setDeleting(null); toast.success(t("weightDeleted"));
  };
  return <Shell>
    <header className="mb-8 flex items-center gap-3">
      <Button asChild variant="secondary" size="icon" className="h-11 w-11 shrink-0 rounded-full"><Link to="/einstellungen" aria-label={t("personalDetailsBack")}><ArrowLeft /></Link></Button>
      <h1 className="text-2xl font-bold text-foreground">{t("weightHistoryTitle")}</h1>
    </header>
    <section className="border-y border-border py-7 text-center">
      <Scale className="mx-auto mb-3 h-8 w-8 text-primary" />
      <h2 className="text-sm font-medium text-muted-foreground">{t("weightLastLog")}</h2>
      {latest ? <>
        <p className="mt-2 text-5xl font-bold text-foreground">{F.decimal(latest.kg)} <span className="text-xl font-medium text-muted-foreground">kg</span></p>
        <p className="mt-3 flex items-center justify-center gap-2 text-sm text-muted-foreground"><CalendarDays className="h-4 w-4" />{F.date(latest.date)}</p>
        {first && change !== null ? <div className="mt-5">
          <p className="text-lg font-semibold text-primary">{change > 0 ? "+" : ""}{F.kg(change)}</p>
          <p className="mt-1 text-sm text-muted-foreground">{t("weightSince", { month: F.dateLong(calendarDate(first.date), { month: "long", year: "numeric" }) })}</p>
          <p className="mt-2 text-xs text-muted-foreground">{t("weightBaseline", { date: F.date(first.date) })}</p>
        </div> : <p className="mt-5 text-sm text-muted-foreground">{t("weightNeedBaseline")}</p>}
      </> : <p className="mt-4 text-sm text-muted-foreground">{t("noWeights")}</p>}
    </section>
    {sorted.length > 0 && <section className="mt-7">
      <h2 className="mb-2 font-bold text-foreground">{t("weighIns")}</h2>
      <ul className="divide-y divide-border">
        {[...sorted].reverse().map(entry => <li key={entry.date} className="flex min-h-20 items-center gap-2 py-3">
          <div className="min-w-0 flex-1"><p className="text-sm text-muted-foreground">{F.date(entry.date)}</p><p className="mt-1 text-lg font-bold text-foreground">{F.kg(entry.kg)}</p>{photoCounts[entry.date] ? <Link to="/fortschrittsfotos" search={{ weight: entry.date }} className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-primary"><Images className="h-4 w-4" />{t("weightPhotos", { n: F.num(photoCounts[entry.date] ?? 0) })}</Link> : null}</div>
          <Button variant="ghost" size="icon" disabled={!mounted} aria-label={`${t("editWeight")} · ${F.date(entry.date)}`} onClick={() => open(entry)} className="h-11 w-11 text-primary"><Pencil /></Button>
          <Button variant="ghost" size="icon" disabled={!mounted} aria-label={`${t("deleteWeight")} · ${F.date(entry.date)}`} onClick={() => setDeleting(entry)} className="h-11 w-11 text-muted-foreground"><Trash2 /></Button>
        </li>)}
      </ul>
    </section>}
    <div className="h-24" />
    <div className="fixed inset-x-0 bottom-20 z-10 mx-auto max-w-md border-t border-border bg-background/95 px-5 py-3 backdrop-blur-lg">
      <Button disabled={!mounted} onClick={() => open()} className="h-12 w-full rounded-full text-base"><Plus />{t("logWeight")}</Button>
    </div>
    <Dialog open={editing !== null} onOpenChange={v => { if (!v) setEditing(null); }}>
      <DialogContent className="w-[calc(100%-2rem)] max-w-sm">
        <DialogTitle>{t("editWeight")}</DialogTitle>
        <DialogDescription>{editing && mounted && editing === todayKey() ? t("weightTodayNote") : t("personalTargetNote")}</DialogDescription>
        <form onSubmit={e => { e.preventDefault(); save(); }} className="space-y-4">
          {editing && <p className="text-sm text-muted-foreground">{F.date(editing)}</p>}
          <div className="flex items-center gap-3"><DecimalInput key={editing} aria-label={t("editWeight")} nullable value={Number.isFinite(parseDecimal(draft)) ? parseDecimal(draft) : null} onInput={e => { setDraft(e.currentTarget.value); setError(""); }} onValueChange={() => {}} className="h-12 w-full min-w-0 rounded-lg border border-input bg-background px-3 text-xl text-foreground" /><span className="text-muted-foreground">kg</span></div>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <div className="grid grid-cols-2 gap-3"><Button type="button" variant="outline" onClick={() => setEditing(null)}>{t("cancel_w")}</Button><Button type="submit">{t("saveBtn")}</Button></div>
        </form>
      </DialogContent>
    </Dialog>
    <Dialog open={deleting !== null} onOpenChange={v => { if (!v) setDeleting(null); }}>
      <DialogContent className="w-[calc(100%-2rem)] max-w-sm">
        <DialogTitle className="pr-6 leading-snug">{t("weightDeleteQuestion")}</DialogTitle>
        <DialogDescription>{deleting ? t("weightDeleteDetail", { date: F.date(deleting.date), weight: F.kg(deleting.kg) }) : ""}{deleting && photoCounts[deleting.date] ? ` ${t("weightDeletePhotoNote")}` : ""}</DialogDescription>
        <div className="grid grid-cols-2 gap-3"><Button variant="outline" onClick={() => setDeleting(null)}>{t("cancel_w")}</Button><Button variant="destructive" className="h-auto min-h-10 whitespace-normal" onClick={remove}>{t("deleteWeight")}</Button></div>
      </DialogContent>
    </Dialog>
  </Shell>;
}