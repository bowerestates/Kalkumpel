import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Heart, Link2, PersonStanding, Footprints, Smartphone, Flame } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PrimaryButton, Logo, Ring } from "@/components/kk";
import { useT } from "@/lib/i18n";
import { useFormat } from "@/lib/format";
import { emptyHealthSetup, HEALTH_ROLLOVER_LIMIT, type HealthSetup } from "@/lib/health-setup";
import runner from "@/assets/health-runner.jpg";

export function HealthOnboarding({ value, budget, onChange, onDone, onBack }: {
  value: HealthSetup; budget: number; onChange: (value: HealthSetup) => void; onDone: () => void; onBack: () => void;
}) {
  const t = useT();
  const F = useFormat();
  const [page, setPage] = useState(0);
  const [prepared, setPrepared] = useState(false);
  useEffect(() => { window.scrollTo({ top: 0, behavior: "instant" }); }, [page]);
  const platform = value.platform === "android" ? t("healthAndroid") : t("healthApple");
  const next = () => page === 3 ? onDone() : setPage(page + 1);
  const answer = (yes: boolean) => {
    onChange({ ...value, ...(page === 0 ? { addBurnedCalories: yes } : page === 1 ? { syncWorkouts: yes, connectionRequested: false } : { rolloverCalories: yes }) });
    // Declining workout sync bypasses the connection holder, but keeps rollover optional.
    if (page === 1 && !yes) setPage(3); else next();
  };
  const titles = [t("healthBurnTitle"), t("healthSyncTitle", { platform }), t("healthConnectTitle", { platform }), t("healthRolloverTitle")];
  const subtitles = [t("healthBurnSub"), t("healthSyncSub"), t("healthConnectSub"), t("healthRolloverSub", { n: F.num(HEALTH_ROLLOVER_LIMIT) })];
  return (
    <div className="flex min-h-[calc(100dvh-3.5rem)] flex-col">
      <div className="mb-7 flex items-center gap-3">
        <Button variant="ghost" size="icon" className="h-11 w-11 rounded-full bg-muted" aria-label={t("back")} onClick={() => page === 0 ? onBack() : (setPrepared(false), setPage(page === 3 && !value.syncWorkouts ? 1 : page - 1))}><ArrowLeft /></Button>
        <div className="flex flex-1 gap-1.5" aria-hidden="true">{[0, 1, 2, 3].map((i) => <span key={i} className={`h-1 flex-1 rounded-full ${i <= page ? "bg-primary" : "bg-muted"}`} />)}</div>
      </div>
      <h1 className="text-3xl font-bold leading-snug text-foreground">{titles[page]}</h1>
      <p className="mt-3 text-base leading-relaxed text-muted-foreground">{subtitles[page]}</p>
      {(page === 1 || page === 2) && <fieldset className="mt-4"><legend className="mb-2 text-sm text-muted-foreground">{t("healthPlatform")}</legend><div className="grid grid-cols-2 gap-2">{(["ios", "android"] as const).map((p) => <Button key={p} variant={value.platform === p ? "default" : "outline"} className="h-auto min-h-11 whitespace-normal" aria-pressed={value.platform === p} onClick={() => { setPrepared(false); onChange({ ...value, platform: p, connectionRequested: false }); }}>{p === "ios" ? t("healthApple") : t("healthAndroid")}</Button>)}</div></fieldset>}
      <div className="flex flex-1 flex-col justify-center py-7">
        {page === 0 && <div>
          <p className="mb-3 text-xs text-muted-foreground">{t("healthExample")}</p>
          <div className="divide-y divide-border border-y border-border">
            {[[t("healthRun"), 320, PersonStanding], [t("healthYoga"), 90, Heart], [t("healthSteps"), 80, Footprints]].map(([name, kcal, Icon]) => { const ActivityIcon = Icon as typeof Heart; return <div key={String(name)} className="flex items-center gap-3 py-5"><ActivityIcon className="h-6 w-6 shrink-0 text-primary" /><span className="flex-1 font-medium text-foreground">{String(name)}</span><span className="font-semibold text-primary">+{F.num(Number(kcal))} kcal</span></div>; })}
          </div>
          <div className="mt-4 flex justify-between rounded-lg bg-accent p-4 font-semibold text-primary"><span>{t("healthBonus")}</span><span>+{F.num(490)} kcal</span></div>
          <div className="mt-6 text-center"><p className="text-sm text-muted-foreground">{t("healthBudget")}</p><div className="mt-2 flex items-center justify-center gap-3 text-xl font-semibold text-foreground"><span className="text-muted-foreground line-through">{F.num(budget)}</span><ArrowRight className="h-5 w-5 text-primary" /><span>{F.num(budget + 490)} kcal</span></div></div>
        </div>}
        {page === 1 && <figure className="relative overflow-hidden rounded-lg"><img src={runner} alt={t("healthRunnerAlt")} width={768} height={1024} className="max-h-96 w-full object-cover object-top" /><figcaption className="absolute inset-x-3 bottom-3 rounded-lg bg-card/95 p-4 text-foreground"><p className="text-xs text-muted-foreground">{t("healthExample")}</p><p className="mt-2 flex items-center gap-2 font-semibold"><Flame className="h-5 w-5 text-primary" />{F.num(budget)} kcal <span className="ml-auto text-primary">+{F.num(250)} kcal</span></p></figcaption></figure>}
        {page === 2 && <div className="py-8 text-center"><div className="flex items-center justify-center gap-5"><span className="flex h-24 w-24 items-center justify-center rounded-full bg-accent"><Logo size={64} /></span><Link2 className="h-8 w-8 text-muted-foreground" /><span className="flex h-24 w-24 items-center justify-center rounded-full bg-muted text-primary">{value.platform === "android" ? <Smartphone className="h-12 w-12" /> : <Heart className="h-12 w-12" />}</span></div><p className="mt-6 font-semibold text-foreground">{platform}</p>{prepared && <p role="status" className="mt-4 text-sm leading-relaxed text-primary">{t("healthPrepared")}</p>}</div>}
        {page === 3 && <div><p className="mb-5 text-xs text-muted-foreground">{t("healthExample")}</p><div className="grid grid-cols-2 gap-3">{[false, true].map((today) => <div key={String(today)} className="flex flex-col items-center gap-3 rounded-lg border border-border p-3"><p className="font-semibold text-foreground">{today ? t("healthToday") : t("healthYesterday")}</p><Ring value={budget - 150} max={budget + (today ? 150 : 0)} size={116} stroke={8}><Flame className="h-7 w-7 text-primary" /></Ring><p className="text-xs text-muted-foreground">{t("healthRemaining")}</p><p className="text-lg font-semibold text-primary">{F.num(today ? 300 : 150)} kcal</p>{today && <span className="text-xs text-muted-foreground">+{F.num(150)} kcal</span>}</div>)}</div></div>}
      </div>
      <p className="mb-5 text-sm leading-relaxed text-muted-foreground">{t("healthFuture")}</p>
      <div className="space-y-2 pb-2">
        {page === 2 ? <PrimaryButton disabled={!value.platform} onClick={() => prepared ? next() : (onChange({ ...value, connectionRequested: true }), setPrepared(true))}>{prepared ? t("next") : t("healthPrepare")}</PrimaryButton> : <><PrimaryButton onClick={() => answer(true)}>{t("yes")}</PrimaryButton><Button variant="ghost" className="h-11 w-full" onClick={() => answer(false)}>{t("no")}</Button></>}
        <Button variant="link" className="h-11 w-full text-muted-foreground" onClick={() => { onChange(emptyHealthSetup(value.platform)); onDone(); }}>{t("healthSkip")}</Button>
      </div>
    </div>
  );
}