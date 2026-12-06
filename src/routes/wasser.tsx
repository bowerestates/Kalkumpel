import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { Shell } from "@/components/kk";
import { WaterDetail } from "@/components/water-card";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n";

export const Route = createFileRoute("/wasser")({
  head: () => ({
    meta: [
      { title: "Wasserkonsum – Kalkumpel" },
      { name: "description", content: "Dein tägliches Wasserziel: Fortschritt, Gläser und die letzten 7 Tage." },
      { property: "og:title", content: "Wasserkonsum – Kalkumpel" },
      { property: "og:description", content: "Trinkwasser festhalten und Dein tägliches Ziel erreichen." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: WaterPage,
});

function WaterPage() {
  const t = useT();
  return (
    <Shell>
      <div className="mb-6 flex items-center gap-3">
        <Button asChild variant="secondary" size="icon" className="h-11 w-11 shrink-0 rounded-full">
          <Link to="/heute" aria-label={t("waterBack")}><ArrowLeft /></Link>
        </Button>
        <h1 className="text-3xl font-bold text-foreground">{t("waterTab")}</h1>
      </div>
      <WaterDetail />
    </Shell>
  );
}
