import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/legal-page";
import { useT } from "@/lib/i18n";
import { getPrivacyPolicy } from "@/lib/legal";

export const Route = createFileRoute("/datenschutz")({
  head: () => ({
    meta: [
      { title: "Datenschutzerklärung – Kalkumpel" },
      { name: "description", content: "Wie Kalkumpel Deine Daten verarbeitet und welche Rechte Du hast." },
      { property: "og:title", content: "Datenschutzerklärung – Kalkumpel" },
      { property: "og:description", content: "Wie Kalkumpel Deine Daten verarbeitet und welche Rechte Du hast." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: function Page() {
    const t = useT();
    return <LegalPage title={t("privacyPolicyTitle")} doc={getPrivacyPolicy()} collapsible />;
  },
});
