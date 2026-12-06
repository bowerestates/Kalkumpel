import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, BellRing, Heart, Mail, Monitor, SlidersHorizontal } from "lucide-react";
import type { ReactNode } from "react";
import { Shell } from "@/components/kk";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useT } from "@/lib/i18n";
import { setState, useStore } from "@/lib/store";
import { cn, useMounted } from "@/lib/utils";
import { AppearancePreview } from "@/components/appearance-preview";
import { readPreferences, type Preferences } from "@/lib/preferences";
import { emptyHealthSetup, HEALTH_ROLLOVER_LIMIT, type HealthSetup } from "@/lib/health-setup";
import { consentPreferenceProfile, healthPreferenceProfile, preferenceProfile } from "@/lib/preference-patches";
import { useFormat } from "@/lib/format";

export const Route = createFileRoute("/profil/einstellungen")({
  head: () => ({ meta: [
    { title: "Deine Einstellungen – Kalkumpel" },
    { name: "description", content: "Darstellung, Erfolge und Einwilligungen in Kalkumpel verwalten." },
    { property: "og:title", content: "Deine Einstellungen – Kalkumpel" },
    { property: "og:description", content: "Deine persönlichen Einstellungen und Gesundheitswünsche für später." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }), component: PreferencesPage,
});

function PreferencesPage() {
  const t = useT(); const F = useFormat(); const mounted = useMounted();
  const profile = useStore(s => s.profile);
  const preferences = readPreferences(profile.onboardingDetails?.preferences);
  const health = profile.onboardingDetails?.healthSetup ?? emptyHealthSetup();
  const change = (patch: Partial<Preferences>) => setState(s => ({ profile: preferenceProfile(s.profile, patch), ...(patch.badgeCelebrations === false ? { badgeQueue: [] } : {}) }));
  const changeHealth = (patch: Partial<HealthSetup>) => setState(s => ({ profile: healthPreferenceProfile(s.profile, patch) }));
  const consent = (field: "marketing" | "personalization", enabled: boolean) => {
    if (!mounted) return;
    setState(s => ({ profile: consentPreferenceProfile(s.profile, field, enabled, new Date()) }));
  };
  return <Shell>
    <header className="mb-8 flex items-center gap-3">
      <Button asChild variant="secondary" size="icon" className="h-11 w-11 shrink-0 rounded-full"><Link to="/einstellungen" aria-label={t("personalDetailsBack")}><ArrowLeft /></Link></Button>
      <h1 className="text-2xl font-bold text-foreground">{t("preferencesTitle")}</h1>
    </header>
    <Section title={t("preferencesAppearance")} icon={<Monitor className="h-5 w-5" />}>
      <div className="grid grid-cols-3 gap-2 pb-5" role="group" aria-label={t("preferencesAppearance")}>
        {(["system", "light", "dark"] as const).map(value => {
          const label = t(value === "system" ? "preferencesSystem" : value === "light" ? "preferencesLight" : "preferencesDark");
          const selected = preferences.appearance === value;
          return <Button key={value} variant="outline" disabled={!mounted} aria-label={label} title={label} aria-pressed={selected} onClick={() => change({ appearance: value })}
            className={cn("h-24 min-w-0 rounded-xl p-2", selected ? "border-primary bg-accent ring-2 ring-primary/30" : "bg-card")}>
            <AppearancePreview variant={value} className="h-full w-full" />
            <span className="sr-only">{label}</span>
          </Button>;
        })}
      </div>
      <PreferenceSwitch icon={<BellRing className="h-5 w-5" />} label={t("preferencesCelebrations")} note={t("preferencesCelebrationsNote")} checked={preferences.badgeCelebrations} disabled={!mounted} onChange={v => change({ badgeCelebrations: v })} />
      <Button asChild variant="link" className="h-auto whitespace-normal px-0"><Link to="/" search={{ ansicht: true }}>{t("welcomePreview")}</Link></Button>
    </Section>
    <Section title={t("preferencesNutrition")} icon={<SlidersHorizontal className="h-5 w-5" />}>
      <Button asChild variant="link" className="h-auto whitespace-normal px-0"><Link to="/profil/ziele">{t("nutritionGoalsTitle")}</Link></Button>
    </Section>
    <Section title={t("preferencesHealth")} icon={<Heart className="h-5 w-5" />}>
      <p className="mb-4 text-sm leading-relaxed text-muted-foreground">{t("healthFuture")}</p>
      <div className="mb-3 grid grid-cols-2 gap-2" role="group" aria-label={t("healthPlatform")}>
        {(["ios", "android"] as const).map(platform => <Button key={platform} disabled={!mounted} variant={health.platform === platform ? "default" : "outline"} aria-pressed={health.platform === platform} onClick={() => changeHealth({ platform, connectionRequested: false })} className="h-auto min-h-11 whitespace-normal rounded-lg">{t(platform === "ios" ? "healthApple" : "healthAndroid")}</Button>)}
      </div>
      <p className="mb-2 text-xs text-muted-foreground">{t("preferencesNoConnection")}</p>
      <PreferenceSwitch label={t("preferencesWorkouts")} checked={health.syncWorkouts} disabled={!mounted} onChange={v => changeHealth({ syncWorkouts: v, ...(!v ? { connectionRequested: false } : {}) })} />
      <PreferenceSwitch label={t("preferencesConnection")} checked={health.connectionRequested} disabled={!mounted || !health.platform || !health.syncWorkouts} onChange={v => changeHealth({ connectionRequested: v })} />
      <PreferenceSwitch label={t("preferencesBurned")} checked={health.addBurnedCalories} disabled={!mounted} onChange={v => changeHealth({ addBurnedCalories: v })} />
      <PreferenceSwitch label={t("preferencesRollover")} note={t("healthRolloverSub", { n: F.num(HEALTH_ROLLOVER_LIMIT) })} checked={health.rolloverCalories} disabled={!mounted} onChange={v => changeHealth({ rolloverCalories: v })} />
    </Section>
    <Section title={t("privacyChoices")} icon={<Mail className="h-5 w-5" />}>
      <PreferenceSwitch label={t("personalRecommendations")} note={t("preferencesPersonalNote")} checked={profile.dataConsent?.personalization ?? false} disabled={!mounted} onChange={v => consent("personalization", v)} />
      <PreferenceSwitch label={t("preferencesMarketing")} note={t("preferencesMarketingNote")} checked={profile.dataConsent?.marketing ?? false} disabled={!mounted} onChange={v => consent("marketing", v)} />
    </Section>
  </Shell>;
}

function Section({ title, icon, children }: { title: string; icon: ReactNode; children: ReactNode }) {
  return <section className="mb-7 border-b border-border pb-5"><h2 className="mb-5 flex items-center gap-2 text-base font-bold text-foreground"><span className="text-primary">{icon}</span>{title}</h2>{children}</section>;
}
function PreferenceSwitch({ label, note, icon, checked, disabled, onChange }: { label: string; note?: string; icon?: ReactNode; checked: boolean; disabled: boolean; onChange: (checked: boolean) => void }) {
  return <label className="flex min-h-16 items-center justify-between gap-4 border-t border-border py-4 first:border-0">
    <span className="flex min-w-0 items-start gap-2">{icon && <span className="mt-1 shrink-0 text-primary">{icon}</span>}<span className="min-w-0"><span className="block text-sm font-semibold text-foreground">{label}</span>{note && <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">{note}</span>}</span></span>
    <Switch aria-label={label} checked={checked} disabled={disabled} onCheckedChange={onChange} />
  </label>;
}