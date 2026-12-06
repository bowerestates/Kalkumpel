import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/legal-page";
import { useT } from "@/lib/i18n";
import { impressum } from "@/lib/legal";

export const Route = createFileRoute("/impressum")({
  head: () => ({
    meta: [
      { title: "Impressum – Kalkumpel" },
      { name: "description", content: "Anbieterkennzeichnung der Kalkumpel-App." },
      { property: "og:title", content: "Impressum – Kalkumpel" },
      { property: "og:description", content: "Anbieterkennzeichnung der Kalkumpel-App." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: function Page() {
    const t = useT();
    return <LegalPage title={t("impressumTitle")} doc={impressum} />;
  },
});
