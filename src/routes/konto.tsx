import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { Shell } from "@/components/kk";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { useT } from "@/lib/i18n";
import { getState, setState } from "@/lib/store";
import { ensureDeviceIdentity } from "@/lib/sync";

export const Route = createFileRoute("/konto")({
  head: () => ({ meta: [
    { title: "Plan sichern – Kalkumpel" },
    { name: "description", content: "Bestätige, wie Kalkumpel Deinen persönlichen Plan auf diesem Gerät speichert – ohne Konto und ohne E-Mail." },
    { property: "og:title", content: "Plan sichern – Kalkumpel" },
    { property: "og:description", content: "Dein Plan wird mit einer zufälligen Gerätekennung gespeichert." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: SaveProgress,
});

/** Consent step after onboarding. No account: data is linked to an anonymous device ID. */
function SaveProgress() {
  const t = useT();
  const navigate = useNavigate();
  const [storage, setStorage] = useState(false);
  const [personalization, setPersonalization] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const consent = getState().profile.dataConsent;
    setStorage(consent?.storage ?? false);
    setPersonalization(consent?.personalization ?? false);
  }, []);
  const proceed = async () => {
    if (!storage || busy) return;
    setBusy(true);
    setState((s) => ({ profile: { ...s.profile, dataConsent: {
      version: "profile-storage-v1", storage, personalization, updatedAt: new Date().toISOString(),
    } } }));
    await ensureDeviceIdentity();
    setBusy(false);
    navigate({ to: "/paywall" });
  };
  return <Shell nav={false}>
    <div className="mb-8 flex items-center gap-3">
      <Button variant="secondary" size="icon" aria-label={t("back")} className="h-11 w-11 rounded-full bg-muted text-foreground shadow-none" onClick={() => navigate({ to: "/onboarding" })}>
        <ArrowLeft />
      </Button>
      <div role="progressbar" aria-valuenow={100} aria-valuemin={0} aria-valuemax={100} aria-label={t("saveProgress")} className="h-1 flex-1 rounded-full bg-primary" />
    </div>
    <div className="flex min-h-[calc(100svh-9rem)] flex-col">
      <h1 className="text-3xl font-extrabold leading-tight text-foreground">{t("saveProgress")}</h1>
      <p className="mt-3 text-base text-muted-foreground">{t("saveProgressSub")}</p>
      <div className="flex flex-1 items-center justify-center py-10" aria-hidden="true">
        <span className="flex h-24 w-24 items-center justify-center rounded-full bg-muted text-primary"><ShieldCheck className="h-12 w-12" strokeWidth={1.5} /></span>
      </div>
      <div className="space-y-5 pb-4">
        <Button type="button" onClick={proceed} disabled={!storage || busy} className="h-auto min-h-16 w-full whitespace-normal rounded-full px-5 py-4 text-lg font-semibold shadow-none">
          {t("continuePlan")}
        </Button>
        <div className="space-y-4">
          <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-foreground"><Checkbox checked={storage} onCheckedChange={(v) => setStorage(v === true)} className="mt-1 h-5 w-5" /><span>{t("storageConsent")}</span></label>
          <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-foreground"><Checkbox checked={personalization} onCheckedChange={(v) => setPersonalization(v === true)} className="mt-1 h-5 w-5" /><span>{t("personalConsent")}</span></label>
        </div>
        <p className="text-xs leading-relaxed text-muted-foreground">{t("consentNote")}</p>
        <p className="text-center text-xs text-muted-foreground">{t("accountFreeNote")}</p>
      </div>
    </div>
  </Shell>;
}
