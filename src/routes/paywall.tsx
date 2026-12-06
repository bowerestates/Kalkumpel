import { ensureDeviceIdentity } from "@/lib/sync";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Check, X } from "lucide-react";
import { useState } from "react";
import { Logo, PrimaryButton, Shell } from "@/components/kk";
import { useT } from "@/lib/i18n";
import { useFormat } from "@/lib/format";
import { setState } from "@/lib/store";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/paywall")({
  head: () => ({
    meta: [
      { title: "Premium – Kalkumpel" },
      { name: "description", content: "Teste Kalkumpel Premium 3 Tage kostenlos." },
      { property: "og:title", content: "Premium – Kalkumpel" },
      { property: "og:description", content: "Unbegrenzte Foto-Erkennung, Barcode-Scanner und mehr." },
      { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Paywall,
});

function Paywall() {
  const t = useT();
  const F = useFormat();
  const navigate = useNavigate();
  const [plan, setPlan] = useState<"weekly" | "monthly" | "yearly">("yearly");
  const go = async (p: "none" | "weekly" | "monthly" | "yearly") => {
    await ensureDeviceIdentity();
    const { data } = await supabase.auth.getUser();
    if (!data.user) { toast.error(t("deviceIdError")); return; }
    if (p !== "none") { toast.info(t("paymentUpcoming")); return; }
    setState({ plan: "none" });
    navigate({ to: "/heute" });
  };
  return (
    <Shell nav={false}>
      <button aria-label={t("maybeLater")} onClick={() => go("none")} className="ml-auto block rounded-full bg-card p-2 text-muted-foreground">
        <X className="h-5 w-5" />
      </button>
      <div className="flex flex-col items-center text-center">
        <Logo size={80} />
        <h1 className="mt-4 text-3xl font-extrabold text-foreground">{t("paywallTitle")}</h1>
        <p className="mt-2 text-muted-foreground">{t("paywallSub")}</p>
      </div>
      <ul className="my-8 space-y-3">
        {(["pw1", "pw2", "pw3", "pw4"] as const).map((k) => (
          <li key={k} className="flex items-center gap-3 text-foreground">
            <span className="rounded-full bg-primary p-1 text-primary-foreground"><Check className="h-4 w-4" /></span>
            {t(k)}
          </li>
        ))}
      </ul>
      <div className="space-y-3">
        <PlanCard active={plan === "weekly"} onClick={() => setPlan("weekly")} title={t("weekly")} price={F.currency(5.99)} unit={t("perWeek")} trial={t("freeTrial")} />
        <PlanCard active={plan === "monthly"} onClick={() => setPlan("monthly")} title={t("monthly")} price={F.currency(11.99)} unit={t("perMonth")} trial={t("freeTrial")} />
        <PlanCard active={plan === "yearly"} onClick={() => setPlan("yearly")} title={t("yearly")} price={F.currency(34.99)} unit={t("perYear")} trial={t("freeTrial")} badge={t("save")} sub={`${F.currency(34.99 / 12)} ${t("perMonth")}`} />
      </div>
      <PrimaryButton className="mt-6" onClick={() => go(plan)}>{t("startTrial")}</PrimaryButton>
      <button onClick={() => go("none")} className="mt-3 w-full py-2 text-sm text-muted-foreground">{t("continueFree")}</button>
    </Shell>
  );
}

function PlanCard(props: { active: boolean; onClick: () => void; title: string; price: string; unit: string; sub?: string; badge?: string; trial?: string }) {
  return (
    <button
      onClick={props.onClick}
      className={cn("relative flex w-full items-center justify-between rounded-2xl border-2 bg-card p-4 text-left", props.active ? "border-primary" : "border-border")}
    >
      {props.badge && (
        <span className="absolute -top-3 right-4 rounded-full bg-primary px-3 py-0.5 text-xs font-bold text-primary-foreground">{props.badge}</span>
      )}
      <div>
        <p className="font-semibold text-foreground">{props.title}</p>
        {props.trial && <p className="text-sm text-primary">{props.trial}</p>}
        {props.sub && <p className="text-xs text-muted-foreground">{props.sub}</p>}
      </div>
      <p className="text-foreground"><span className="text-xl font-bold">{props.price}</span> <span className="text-sm text-muted-foreground">{props.unit}</span></p>
    </button>
  );
}
