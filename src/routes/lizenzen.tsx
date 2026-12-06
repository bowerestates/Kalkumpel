import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { Card, Shell } from "@/components/kk";
import { Button } from "@/components/ui/button";
import { useT, type TKey } from "@/lib/i18n";

export const Route = createFileRoute("/lizenzen")({
  head: () => ({
    meta: [
      { title: "Open Data & Lizenzen – Kalkumpel" },
      { name: "description", content: "Quellen und Lizenzen der Nährwertdaten in Kalkumpel: BLS 4.0, Open Food Facts und USDA." },
      { property: "og:title", content: "Open Data & Lizenzen – Kalkumpel" },
      { property: "og:description", content: "Woher Kalkumpels Nährwerte kommen und unter welchen Lizenzen sie stehen." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Licences,
});

const SOURCES: { title: TKey; text: TKey; extra?: string; links: { href: string; label: string }[] }[] = [
  { title: "licBlsTitle", text: "licBls", extra: "Max Rubner-Institut (2025): Bundeslebensmittelschlüssel (BLS), Version 4.0 — Deutsche Nährstoffdatenbank. Karlsruhe. DOI: 10.25826/Data20251217-134202-0",
    links: [{ href: "https://www.blsdb.de/", label: "blsdb.de" }, { href: "https://doi.org/10.25826/Data20251217-134202-0", label: "DOI" }, { href: "https://creativecommons.org/licenses/by/4.0/", label: "CC BY 4.0" }] },
  { title: "licOffTitle", text: "licOff", links: [{ href: "https://world.openfoodfacts.org/", label: "openfoodfacts.org" }, { href: "https://opendatacommons.org/licenses/odbl/1-0/", label: "ODbL" }, { href: "https://opendatacommons.org/licenses/dbcl/1-0/", label: "DbCL" }] },
  { title: "licUsdaTitle", text: "licUsda", links: [{ href: "https://fdc.nal.usda.gov/", label: "fdc.nal.usda.gov" }, { href: "https://creativecommons.org/publicdomain/zero/1.0/", label: "CC0 1.0" }] },
];

function Licences() {
  const t = useT();
  return (
    <Shell>
      <div className="mb-6 flex items-center gap-3">
        <Button asChild variant="secondary" size="icon" className="h-11 w-11 shrink-0 rounded-full">
          <Link to="/einstellungen" aria-label={t("back")}><ArrowLeft /></Link>
        </Button>
        <h1 className="text-3xl font-bold text-foreground">{t("licencesTitle")}</h1>
      </div>
      <p className="mb-4 text-sm text-muted-foreground">{t("licIntro")}</p>
      <div className="space-y-4">
        {SOURCES.map((s) => (
          <Card key={s.title}>
            <h2 className="font-bold text-foreground">{t(s.title)}</h2>
            <p className="mt-2 text-sm text-foreground">{t(s.text)}</p>
            {s.extra && <p className="mt-2 text-xs text-muted-foreground">{s.extra}</p>}
            <div className="mt-3 flex flex-wrap gap-2">
              {s.links.map((l) => (
                <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 rounded-full bg-muted px-3 py-1.5 text-xs font-medium text-primary">
                  {l.label}<ExternalLink className="h-3 w-3 opacity-60" />
                </a>
              ))}
            </div>
          </Card>
        ))}
        <Card>
          <h2 className="font-bold text-foreground">{t("licAiTitle")}</h2>
          <p className="mt-2 text-sm text-foreground">{t("licAi")}</p>
        </Card>
      </div>
    </Shell>
  );
}
