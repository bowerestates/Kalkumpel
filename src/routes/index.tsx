import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import welcomeLogo from "@/assets/welcome-logo.png";
import { useT } from "@/lib/i18n";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Kalkumpel – Kalorien zählen leicht gemacht" },
      { name: "description", content: "Dein smarter Begleiter für Kalorien und Nährwerte: Foto-Erkennung, Barcode-Suche und persönliche Ziele." },
      { property: "og:title", content: "Kalkumpel – Kalorien zählen leicht gemacht" },
      { property: "og:description", content: "Dein smarter Begleiter für Kalorien und Nährwerte." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  validateSearch: (search: Record<string, unknown>): { ansicht?: boolean } =>
    search["ansicht"] === true || search["ansicht"] === "1" || search["ansicht"] === 1 ? { ansicht: true } : {},
  component: Welcome,
});

function Welcome() {
  const t = useT();
  const onboarded = useStore((s) => s.onboarded);
  const navigate = useNavigate();
  const { ansicht } = Route.useSearch();
  useEffect(() => {
    if (onboarded && !ansicht) navigate({ to: "/heute" });
  }, [onboarded, ansicht, navigate]);

  return (
    <main className="welcome-page">
      <div className="welcome-content">
        <div className="welcome-brand text-center">
          <img src={welcomeLogo} alt="Kalkumpel" width={488} height={512} className="welcome-logo" />
          <h1 className="welcome-title font-extrabold text-foreground">Kalkumpel</h1>
          <p className="mt-5 max-w-sm text-lg text-muted-foreground">{t("tagline")}</p>
        </div>
        <div className="welcome-actions space-y-3">
          <Button asChild className="h-14 w-full rounded-full text-base font-semibold shadow-none">
          <Link
            to="/onboarding"
          >
            {t("start")}
          </Link>
          </Button>
          {ansicht && onboarded && (
            <Button asChild variant="ghost" className="h-12 w-full rounded-full text-base">
              <Link to="/heute">{t("welcomePreviewBack")}</Link>
            </Button>
          )}
        </div>
      </div>
    </main>
  );
}
