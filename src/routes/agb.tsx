import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/legal-page";
import { useT } from "@/lib/i18n";
import { agb } from "@/lib/legal";

export const Route = createFileRoute("/agb")({
  head: () => ({
    meta: [
      { title: "AGB – Kalkumpel" },
      { name: "description", content: "Allgemeine Geschäftsbedingungen und Abo-Bedingungen von Kalkumpel." },
      { property: "og:title", content: "AGB – Kalkumpel" },
      { property: "og:description", content: "Allgemeine Geschäftsbedingungen und Abo-Bedingungen von Kalkumpel." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: function Page() {
    const t = useT();
    return <LegalPage title={t("termsTitle")} doc={agb} />;
  },
});
