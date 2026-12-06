import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Bell, Database, FileText, Scale as ScaleIcon, ShieldCheck, ChevronRight, ExternalLink, Instagram, Music2, RotateCcw, Scale, SlidersHorizontal, Target, Trash2, UserRound } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { deleteAccount } from "@/lib/account.functions";
import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Card, PrimaryButton, Shell } from "@/components/kk";
import { useT } from "@/lib/i18n";
import { calcTargets, resetStore, setState, useStore, type Activity, type Diet, type Goal, type Profile } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useFormat } from "@/lib/format";
import { Checkbox } from "@/components/ui/checkbox";

export const Route = createFileRoute("/einstellungen")({
  head: () => ({
    meta: [
      { title: "Profil & Einstellungen – Kalkumpel" },
      { name: "description", content: "Verwalte Dein Profil, Deine Ziele und die Sprache." },
      { property: "og:title", content: "Profil & Einstellungen – Kalkumpel" },
      { property: "og:description", content: "Profil, Ziele und Sprache anpassen." },
      { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Settings,
});

function Settings() {
  const t = useT();
  const F = useFormat();
  const navigate = useNavigate();
  const lang = useStore((s) => s.lang);
  const plan = useStore((s) => s.plan);
  const stored = useStore((s) => s.profile);
  const targets = useStore((s) => s.targets);
  const [p, setP] = useState<Profile>(stored);
  useEffect(() => setP(stored), [stored]);
  const dirty = JSON.stringify(p) !== JSON.stringify(stored);
  const draftTargets = calcTargets(p);
  const targetsChanged = JSON.stringify(draftTargets) !== JSON.stringify(targets);
  const valid = p.age >= 18 && p.age <= 100 && p.height >= 100 && p.height <= 250 && p.weight >= 20 && p.weight <= 400 && p.targetWeight >= 20 && p.targetWeight <= 400;
  const [deviceId, setDeviceId] = useState<string | null>(null);
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setDeviceId(data.user?.id ?? null));
    const { data } = supabase.auth.onAuthStateChange((_e, session) => setDeviceId(session?.user?.id ?? null));
    return () => data.subscription.unsubscribe();
  }, []);
  const up = (patch: Partial<Profile>) => setP((x) => ({ ...x, ...patch }));
  const [deleting, setDeleting] = useState(false);
  const deleteFn = useServerFn(deleteAccount);
  const removeAccount = async () => {
    setDeleting(true);
    try {
      const { data } = await supabase.auth.getSession();
      const token = data.session?.access_token;
      const res = token ? await deleteFn({ data: { accessToken: token } }) : { ok: false };
      if (!res.ok) { toast.error(t("deleteAccountFailed")); return; }
      await supabase.auth.signOut({ scope: "local" });
      resetStore();
      toast.success(t("deleteAccountDone"));
      navigate({ to: "/" });
    } catch {
      toast.error(t("deleteAccountFailed"));
    } finally {
      setDeleting(false);
    }
  };

  const save = () => {
    if (!valid) { toast.error(t("invalidProfile")); return; }
    setState({ profile: p, targets: calcTargets(p) });
    toast.success(t("saved"));
  };

  return (
    <Shell>
      <h1 className="mb-5 text-3xl font-bold text-foreground">{t("settings")}</h1>

      <Card className="mb-4">
        <h2 className="mb-2 font-bold text-foreground">{t("account")}</h2>
        <p className="text-sm text-muted-foreground">{t("deviceIdHint")}</p>
        {deviceId && <p className="mt-2 truncate font-mono text-xs text-muted-foreground">{t("deviceIdLabel")}: {deviceId.slice(0, 8)}</p>}
      </Card>

      <Card>
        <h2 className="mb-3 font-bold text-foreground">{t("language")}</h2>
        <div className="grid grid-cols-2 gap-1 rounded-2xl bg-muted p-1">
          {(["de", "en"] as const).map((l) => (
            <button
              key={l}
              onClick={() => setState({ lang: l })}
              className={cn("rounded-xl py-2.5 font-medium", lang === l ? "bg-primary text-primary-foreground" : "text-muted-foreground")}
            >
              {l === "de" ? "🇩🇪 Deutsch" : "🇬🇧 English"}
            </button>
          ))}
        </div>
      </Card>

      <Card className="mt-4">
        <h2 className="mb-4 font-bold text-foreground">{t("profile")}</h2>
        <Button variant="ghost" asChild className="mb-5 h-auto w-full justify-between px-0 py-3 text-primary"><Link to="/profil/daten"><span className="flex items-center gap-2 whitespace-normal text-left"><UserRound />{t("personalDetailsTitle")}</span><ChevronRight /></Link></Button>
        <Button variant="ghost" asChild className="mb-5 h-auto w-full justify-between px-0 py-3 text-primary"><Link to="/profil/einstellungen"><span className="flex items-center gap-2 whitespace-normal text-left"><SlidersHorizontal />{t("preferencesTitle")}</span><ChevronRight /></Link></Button>
        <Button variant="ghost" asChild className="mb-5 h-auto w-full justify-between px-0 py-3 text-primary"><Link to="/profil/ziele"><span className="flex items-center gap-2 whitespace-normal text-left"><Target />{t("nutritionGoalsTitle")}</span><ChevronRight /></Link></Button>
        <Button variant="ghost" asChild className="mb-5 h-auto w-full justify-between px-0 py-3 text-primary"><Link to="/profil/gewicht"><span className="flex items-center gap-2 whitespace-normal text-left"><Scale />{t("weightHistoryTitle")}</span><ChevronRight /></Link></Button>
        <div className="space-y-3">
          <Row label={t("name")}>
            <input value={p.name} onChange={(e) => up({ name: e.target.value })} className="w-32 bg-transparent text-right text-foreground outline-none" />
          </Row>
          <Row label={t("goal")}>
            <Picker label={t("goal")} value={p.goal} onChange={(v) => up({ goal: v as Goal })} options={(["lose", "gain", "maintain"] as Goal[]).map((g) => ({ value: g, label: t(`goal_${g}`) }))} />
          </Row>
          <Row label={t("qActivity").replace("?", "")}>
            <Picker label={t("qActivity").replace("?", "")} value={p.activity} onChange={(v) => up({ activity: v as Activity })} options={(["sedentary", "light", "moderate", "active", "very"] as Activity[]).map((a) => ({ value: a, label: t(`act_${a}`) }))} />
          </Row>
          <Row label={t("dietLabel")}>
            <Picker label={t("dietLabel")} value={p.diet} onChange={(v) => up({ diet: v as Diet })} options={(["none", "vegetarian", "vegan", "pescetarian", "lowcarb"] as Diet[]).map((d) => ({ value: d, label: t(`diet_${d}`) }))} />
          </Row>
        </div>
        {dirty && valid && <p className="mt-4 text-center text-xs text-muted-foreground">{t("previewTargets")}</p>}
        <div className="mt-2 rounded-2xl border border-primary/40 p-3 text-center text-foreground">
          {(() => {
            const v = dirty && valid ? draftTargets : targets;
            return (
              <>
                <div className="text-lg font-bold">{F.kcal(v.kcal)}</div>
                <div className="mt-2 grid grid-cols-3 divide-x divide-border rounded-xl bg-muted px-2 py-2 text-xs text-muted-foreground">
                  <div>
                    <span className="block text-sm font-semibold text-foreground">{F.decimal(v.protein)} g</span>
                    {t("proteinAbbrev")}
                  </div>
                  <div>
                    <span className="block text-sm font-semibold text-foreground">{F.decimal(v.carbs)} g</span>
                    {t("carbsAbbrev")}
                  </div>
                  <div>
                    <span className="block text-sm font-semibold text-foreground">{F.decimal(v.fat)} g</span>
                    {t("fatAbbrev")}
                  </div>
                </div>
              </>
            );
          })()}
        </div>
        <PrimaryButton className="mt-4" disabled={!dirty && !targetsChanged} onClick={save}>{t("recalc")}</PrimaryButton>
      </Card>

      <Card className="mt-4">
        <Row label={t("subscription")}>
          <button onClick={() => navigate({ to: "/paywall" })} className="font-medium text-primary">
            {plan === "none" ? t("noPlan") : plan === "weekly" ? t("weekly") : plan === "yearly" ? t("yearly") : t("monthly")}
          </button>
        </Row>
        <Row label={t("inviteFriends")}>
          <button onClick={() => navigate({ to: "/einladen" })} className="font-medium text-primary">→</button>
        </Row>
        <Button variant="ghost" className="mt-3 h-auto w-full justify-between gap-3 px-0 text-primary" asChild>
          <Link to="/erinnerungen"><span className="flex items-center gap-2 whitespace-normal text-left"><Bell className="h-4 w-4 shrink-0" />{t("remindersTitle")}</span><ChevronRight className="h-4 w-4 shrink-0" /></Link>
        </Button>
        <Button variant="ghost" className="mt-1 h-auto w-full justify-between gap-3 px-0 text-primary" asChild>
          <Link to="/lizenzen"><span className="flex items-center gap-2 whitespace-normal text-left"><Database className="h-4 w-4 shrink-0" />{t("licencesTitle")}</span><ChevronRight className="h-4 w-4 shrink-0" /></Link>
        </Button>
        <Button variant="ghost" className="mt-1 h-auto w-full justify-between gap-3 px-0 text-primary" asChild>
          <Link to="/impressum"><span className="flex items-center gap-2 whitespace-normal text-left"><FileText className="h-4 w-4 shrink-0" />{t("impressumTitle")}</span><ChevronRight className="h-4 w-4 shrink-0" /></Link>
        </Button>
        <Button variant="ghost" className="mt-1 h-auto w-full justify-between gap-3 px-0 text-primary" asChild>
          <Link to="/datenschutz"><span className="flex items-center gap-2 whitespace-normal text-left"><ShieldCheck className="h-4 w-4 shrink-0" />{t("privacyPolicyTitle")}</span><ChevronRight className="h-4 w-4 shrink-0" /></Link>
        </Button>
        <Button variant="ghost" className="mt-1 h-auto w-full justify-between gap-3 px-0 text-primary" asChild>
          <Link to="/agb"><span className="flex items-center gap-2 whitespace-normal text-left"><ScaleIcon className="h-4 w-4 shrink-0" />{t("termsTitle")}</span><ChevronRight className="h-4 w-4 shrink-0" /></Link>
        </Button>
      </Card>

      {stored.dataConsent && <Card className="mt-4">
        <h2 className="mb-3 font-bold text-foreground">{t("privacyChoices")}</h2>
        <label className="flex items-start gap-3 text-sm text-foreground">
            <Checkbox className="mt-1" checked={stored.dataConsent.personalization} onCheckedChange={(v) => setState((s) => ({ profile: { ...s.profile, dataConsent: { ...s.profile.dataConsent, version: "profile-storage-v1", storage: s.profile.dataConsent?.storage ?? false, personalization: v === true, updatedAt: new Date().toISOString() } } }))} />
          <span>{t("personalRecommendations")}</span>
        </label>
      </Card>}

      <Card className="mt-4">
        <h2 className="mb-3 font-bold text-foreground">{t("followUs")}</h2>
        <div className="grid grid-cols-2 gap-2">
          {[
            { href: "https://www.instagram.com/kalkumpel/", label: t("followInstagram"), Icon: Instagram },
            { href: "https://www.tiktok.com/@kalkumpel_ki", label: t("followTiktok"), Icon: Music2 },
          ].map(({ href, label, Icon }) => (
            <a key={href} href={href} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 rounded-2xl border border-primary/40 bg-muted py-3 font-medium text-primary">
              <Icon className="h-4 w-4" />{label}<ExternalLink className="h-3 w-3 opacity-60" />
            </a>
          ))}
        </div>
      </Card>

      <ActionCard
        icon={<RotateCcw className="h-5 w-5" />} title={t("resetTitle")} note={t("resetNote")}
        question={t("resetQuestion")} cancel={t("cancel_w")} confirm={t("resetAction")}
        onConfirm={() => { resetStore(); navigate({ to: "/" }); }}
      />

      {deviceId && (
        <ActionCard
          danger icon={<Trash2 className="h-5 w-5" />} title={t("deleteAccount")} note={t("deleteAccountNote")}
          question={t("deleteAccountTitle")} body={t("deleteAccountBody")} cancel={t("cancel_w")} confirm={t("deleteAccountConfirm")}
          busy={deleting} onConfirm={removeAccount}
        />
      )}
    </Shell>
  );
}

function ActionCard({ icon, title, note, question, body, cancel, confirm, onConfirm, danger, busy }: {
  icon: React.ReactNode; title: string; note: string; question: string; body?: string; cancel: string; confirm: string;
  onConfirm: () => void | Promise<void>; danger?: boolean; busy?: boolean;
}) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <button className={cn("mt-4 flex w-full items-center gap-3 rounded-3xl border bg-card p-4 text-left shadow-sm", danger ? "border-destructive/40 bg-destructive/5" : "border-border")}>
          <span className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-full", danger ? "bg-destructive/10 text-destructive" : "bg-muted text-primary")}>{icon}</span>
          <span className="min-w-0 flex-1">
            <span className={cn("block font-semibold", danger ? "text-destructive" : "text-foreground")}>{title}</span>
            <span className="mt-0.5 block break-words text-xs text-muted-foreground">{note}</span>
          </span>
          <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
        </button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{question}</AlertDialogTitle>
          {body && <AlertDialogDescription>{body}</AlertDialogDescription>}
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={busy}>{cancel}</AlertDialogCancel>
          <Button variant={danger ? "destructive" : "default"} disabled={busy} onClick={() => void onConfirm()}>{confirm}</Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-border pb-3 last:border-0 last:pb-0">
      <span className="text-sm text-muted-foreground">{label}</span>
      {children}
    </div>
  );
}

/** Compact inline dropdown: centered options on a subtly tinted panel. */
function Picker({ label, value, options, onChange }: { label: string; value: string; options: { value: string; label: string }[]; onChange: (v: string) => void }) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger
        aria-label={label}
        className="h-auto w-auto max-w-44 justify-end gap-2 border-0 bg-transparent px-0 py-1 text-right text-foreground shadow-none"
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent className="bg-dropdown text-foreground">
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value} className="justify-center rounded-lg bg-dropdown-item px-3 text-center text-foreground focus:bg-primary/15 focus:text-primary data-[state=checked]:bg-primary/15 data-[state=checked]:text-primary">
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

