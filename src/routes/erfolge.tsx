import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { BadgeGrid } from "@/components/badges";
import { Shell } from "@/components/kk";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n";

export const Route = createFileRoute("/erfolge")({
  head: () => ({
    meta: [
      { title: "Deine Erfolge – Kalkumpel" },
      { name: "description", content: "Deine erreichten Erfolge und die Bedeutung jedes Kalkumpel-Abzeichens." },
      { property: "og:title", content: "Deine Erfolge – Kalkumpel" },
      { property: "og:description", content: "Entdecke Deine erreichten Abzeichen und Deinen nächsten Meilenstein." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Achievements,
});

function Achievements() {
  const t = useT();
  return (
    <Shell>
      <div className="mb-6 flex items-center gap-3">
        <Button asChild variant="secondary" size="icon" className="h-11 w-11 shrink-0 rounded-full">
          <Link to="/fortschritt" aria-label={t("badgesBack")}><ArrowLeft /></Link>
        </Button>
        <h1 className="text-3xl font-bold text-foreground">{t("badgesTitle")}</h1>
      </div>
      <BadgeGrid />
    </Shell>
  );
}