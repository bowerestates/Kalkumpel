import { createFileRoute, Link } from "@tanstack/react-router";
import { Copy, Share2, Users } from "lucide-react";
import { useEffect } from "react";
import { toast } from "sonner";
import { Card, PrimaryButton, Shell } from "@/components/kk";
import { useT } from "@/lib/i18n";
import { useFormat } from "@/lib/format";
import { useStore } from "@/lib/store";
import { refreshInvites } from "@/lib/sync";

export const Route = createFileRoute("/einladen")({
  head: () => ({
    meta: [
      { title: "Freunde einladen – Kalkumpel" },
      { name: "description", content: "Teile Deinen persönlichen Einladungslink und schalte die Freunde-Erfolge frei." },
      { property: "og:title", content: "Freunde einladen – Kalkumpel" },
      { property: "og:description", content: "Gemeinsam dranbleiben: Lade Freunde zu Kalkumpel ein." },
      { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Invite,
});

function Invite() {
  const t = useT();
  const F = useFormat();
  const code = useStore((s) => s.inviteCode);
  const invites = useStore((s) => s.invites ?? 0);
  useEffect(() => { void refreshInvites(); }, []);
  const link = code && typeof window !== "undefined" ? `${window.location.origin}/?ref=${code}` : "";

  const copy = async () => {
    try { await navigator.clipboard.writeText(link); toast.success(t("inviteCopied")); } catch { toast.error(t("inviteCopyFailed")); }
  };
  const share = async () => {
    if (navigator.share) { try { await navigator.share({ title: "Kalkumpel", text: t("inviteShareText"), url: link }); } catch { /* cancelled */ } }
    else void copy();
  };

  return (
    <Shell>
      <h1 className="mb-2 text-3xl font-bold text-foreground">{t("inviteTitle")}</h1>
      <p className="mb-5 text-sm text-muted-foreground">{t("inviteSub")}</p>
      <Card className="flex items-center gap-4">
        <div className="rounded-2xl bg-badge-rose/15 p-3"><Users className="h-7 w-7 text-badge-rose" /></div>
        <div>
          <p className="text-3xl font-extrabold text-foreground">{F.num(invites)}</p>
          <p className="text-sm text-muted-foreground">{t("inviteJoined")}</p>
        </div>
      </Card>
      {code ? (
        <Card className="mt-4">
          <p className="text-xs text-muted-foreground">{t("inviteYourLink")}</p>
          <p className="mt-1 break-all rounded-2xl bg-muted px-3 py-2 text-sm font-medium text-foreground">{link}</p>
          <div className="mt-3 flex gap-2">
            <button type="button" onClick={copy} className="flex flex-1 items-center justify-center gap-2 rounded-full border border-border py-2.5 text-sm font-semibold text-foreground">
              <Copy className="h-4 w-4" /> {t("inviteCopy")}
            </button>
            <button type="button" onClick={share} className="flex flex-1 items-center justify-center gap-2 rounded-full bg-primary py-2.5 text-sm font-semibold text-primary-foreground">
              <Share2 className="h-4 w-4" /> {t("inviteShare")}
            </button>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">{t("inviteHow")}</p>
        </Card>
      ) : (
        <Card className="mt-4">
          <p className="text-sm text-foreground">{t("inviteNeedAccount")}</p>
        </Card>
      )}
    </Shell>
  );
}
