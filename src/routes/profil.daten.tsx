import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, CalendarDays, ChevronRight, Footprints, Pencil, Ruler, Scale, Target, UserRound } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Shell } from "@/components/kk";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useT } from "@/lib/i18n";
import { parseDecimal, useFormat } from "@/lib/format";
import { ageFromBirthDate, personalDetailsPatch, type PersonalField } from "@/lib/personal-details";
import { getState, setState, useStore } from "@/lib/store";
import { useMounted } from "@/lib/utils";
import { DecimalInput } from "@/components/decimal-input";

export const Route = createFileRoute("/profil/daten")({
  head: () => ({ meta: [
    { title: "Persönliche Daten – Kalkumpel" },
    { name: "description", content: "Verwalte Dein Wunschgewicht und Deine persönlichen Angaben in Kalkumpel." },
    { property: "og:title", content: "Persönliche Daten – Kalkumpel" },
    { property: "og:description", content: "Gewicht, Größe, Geburtsdatum und Dein Schrittziel bearbeiten." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: PersonalDetails,
});

function PersonalDetails() {
  const t = useT(); const F = useFormat(); const mounted = useMounted();
  const profile = useStore(s => s.profile);
  const [field, setField] = useState<PersonalField | null>(null);
  const [draft, setDraft] = useState(""); const [error, setError] = useState("");
  const birth = profile.onboardingDetails?.birthDate;
  const age = mounted && birth ? ageFromBirthDate(birth, new Date()) : null;
  const labels = { weight: t("currentWeight"), height: t("height"), targetWeight: t("targetWeight"), birthDate: t("personalBirthDate"), gender: t("sexLabel"), dailyStepGoal: t("personalSteps") };
  const open = (key: PersonalField) => {
    const value = key === "birthDate" ? birth : key === "dailyStepGoal" ? profile.onboardingDetails?.dailyStepGoal : profile[key];
    setDraft(typeof value === "number" ? F.decimal(value, false) : value ?? ""); setError(""); setField(key);
  };
  const save = () => {
    if (!field || !mounted) return;
    const value = field === "birthDate" || field === "gender" ? draft : parseDecimal(draft);
    const patch = personalDetailsPatch(getState(), field, value, new Date());
    if (!patch) { setError(t(field === "dailyStepGoal" ? "personalInvalidSteps" : "invalidProfile")); return; }
    setState(patch); setField(null); toast.success(t("saved"));
  };
  const rows = [
    { key: "weight" as const, icon: Scale, value: F.kg(profile.weight) },
    { key: "height" as const, icon: Ruler, value: `${F.decimal(profile.height)} cm` },
    { key: "birthDate" as const, icon: CalendarDays, value: mounted && birth && age !== null ? F.date(birth) : t("personalNotSet"), detail: age !== null ? t("personalAge", { n: F.num(age) }) : undefined },
    { key: "gender" as const, icon: UserRound, value: t(`gender_${profile.gender}`) },
    { key: "dailyStepGoal" as const, icon: Footprints, value: profile.onboardingDetails?.dailyStepGoal === undefined ? t("personalNotSet") : `${F.num(profile.onboardingDetails.dailyStepGoal)} ${t("personalStepsUnit")}` },
  ];
  return <Shell>
    <header className="mb-8 flex items-center gap-3">
      <Button asChild variant="secondary" size="icon" className="h-11 w-11 shrink-0 rounded-full"><Link to="/einstellungen" aria-label={t("personalDetailsBack")}><ArrowLeft /></Link></Button>
      <h1 className="text-2xl font-bold text-foreground">{t("personalDetailsTitle")}</h1>
    </header>
    <section className="mb-7 border-y border-border py-6">
      <div className="mb-3 flex items-center gap-2 text-sm font-medium text-muted-foreground"><Target className="h-5 w-5 text-primary" />{t("personalGoalTitle")}</div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <p className="text-4xl font-bold text-foreground">{F.decimal(profile.targetWeight)} <span className="text-lg font-medium text-muted-foreground">kg</span></p>
        <Button variant="outline" disabled={!mounted} onClick={() => open("targetWeight")} className="rounded-full text-primary"><Pencil />{t("personalChangeGoal")}</Button>
      </div>
    </section>
    <div className="divide-y divide-border">
      {rows.map(({ key, icon: Icon, value, detail }) => <Button key={key} variant="ghost" disabled={!mounted} onClick={() => open(key)} aria-label={t("personalEdit", { field: labels[key] })} className="h-auto min-h-24 w-full justify-between gap-3 rounded-none px-0 py-5 text-left">
        <span className="flex min-w-0 items-center gap-3"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-muted text-primary"><Icon className="h-5 w-5" /></span><span className="min-w-0 whitespace-normal"><span className="block text-xs font-medium text-muted-foreground">{labels[key]}</span><span className="mt-1 block text-base font-semibold text-foreground">{value}</span>{detail && <span className="block text-xs text-muted-foreground">{detail}</span>}</span></span>
        <Pencil className="shrink-0 text-primary" />
      </Button>)}
    </div>
    <p className="mt-6 text-sm leading-relaxed text-muted-foreground">{t("personalTargetNote")}</p>
    <Button asChild variant="link" className="mt-1 px-0"><Link to="/einstellungen">{t("recalc")}<ChevronRight /></Link></Button>
    <Dialog open={field !== null} onOpenChange={v => { if (!v) setField(null); }}>
      <DialogContent className="w-[calc(100%-2rem)] max-w-sm rounded-2xl">
        <DialogTitle className="pr-6 text-xl text-foreground">{field ? t("personalEdit", { field: labels[field] }) : ""}</DialogTitle>
        <DialogDescription>{t(field === "birthDate" ? "personalBirthHint" : field === "dailyStepGoal" ? "personalStepHint" : "personalTargetNote")}</DialogDescription>
        <form onSubmit={e => { e.preventDefault(); save(); }} className="space-y-4">
          {field === "gender" ? <div className="grid gap-2">{(["female", "male", "diverse"] as const).map(g => <Button key={g} type="button" variant={draft === g ? "default" : "outline"} aria-pressed={draft === g} onClick={() => { setDraft(g); setError(""); }}>{t(`gender_${g}`)}</Button>)}</div>
          : field === "birthDate" ? <input type="date" aria-label={labels.birthDate} value={draft} onChange={e => { setDraft(e.target.value); setError(""); }} className="h-12 w-full min-w-0 rounded-lg border border-input bg-background px-3 text-foreground" />
          : <div className="flex items-center gap-3"><DecimalInput key={field} aria-label={field ? labels[field] : ""} value={Number.isFinite(parseDecimal(draft)) ? parseDecimal(draft) : null} nullable onInput={e => { setDraft(e.currentTarget.value); setError(""); }} onValueChange={() => {}} className="h-12 w-full min-w-0 rounded-lg border border-input bg-background px-3 text-xl text-foreground" /><span className="text-sm text-muted-foreground">{field === "height" ? "cm" : field === "dailyStepGoal" ? t("personalStepsUnit") : "kg"}</span></div>}
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <div className="grid grid-cols-2 gap-3"><Button type="button" variant="outline" onClick={() => setField(null)}>{t("cancel_w")}</Button><Button type="submit">{t("personalSave")}</Button></div>
        </form>
      </DialogContent>
    </Dialog>
  </Shell>;
}