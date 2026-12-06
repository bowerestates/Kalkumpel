import { Link } from "@tanstack/react-router";
import { ArrowLeft, ChevronDown } from "lucide-react";
import { Fragment } from "react";
import { Card, Shell } from "@/components/kk";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n";
import type { LegalDoc } from "@/lib/legal";

/** Renders text with [[placeholders]] highlighted so missing details are easy to spot. */
function WithPlaceholders({ text }: { text: string }) {
  const parts = text.split(/(\[\[.+?\]\]|\[[^\]]+\]\(https:\/\/[^)]+\))/g);
  return (
    <>
      {parts.map((part, i) =>
        part.startsWith("[[") ? (
          <mark key={i} className="rounded bg-accent px-1 font-medium text-accent-foreground">{part.slice(2, -2)}</mark>
        ) : (
          part.startsWith("[") && part.includes("](https://") ? (
            <a key={i} href={part.slice(part.indexOf("](") + 2, -1)} target="_blank" rel="noopener noreferrer" className="font-medium text-primary underline underline-offset-4">{part.slice(1, part.indexOf("]("))}</a>
          ) : <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  );
}

export function LegalPage({ title, doc, collapsible = false }: { title: string; doc: LegalDoc; collapsible?: boolean }) {
  const t = useT();
  return (
    <Shell>
      <div className="mb-4 flex items-center gap-3">
        <Button asChild variant="secondary" size="icon" className="h-11 w-11 shrink-0 rounded-full">
          <Link to="/einstellungen" aria-label={t("back")}><ArrowLeft /></Link>
        </Button>
        <h1 className="min-w-0 flex-1 text-3xl font-bold text-foreground [overflow-wrap:anywhere]">{title}</h1>
      </div>
      <div lang="de" className="[overflow-wrap:anywhere]"><Card>
        <p className="mb-4 text-xs text-muted-foreground">{t("legalUpdated")}: <WithPlaceholders text={doc.updated} /></p>
        <div className="space-y-5">
          {doc.sections.map((s) =>
            collapsible ? (
              <details key={s.h} className="group rounded-xl border border-border px-3 py-2.5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-primary [&::-webkit-details-marker]:hidden">
                  <span>{s.h}</span>
                  <ChevronDown className="h-4 w-4 shrink-0 text-primary transition-transform group-open:rotate-180" />
                </summary>
                <div className="mt-2">
                  {s.p.map((p, i) => <p key={i} className="mb-1.5 text-sm text-foreground"><WithPlaceholders text={p} /></p>)}
                </div>
              </details>
            ) : (
              <section key={s.h}>
                <h2 className="mb-1.5 font-bold text-foreground">{s.h}</h2>
                {s.p.map((p, i) => <p key={i} className="mb-1.5 text-sm text-foreground"><WithPlaceholders text={p} /></p>)}
              </section>
            ),
          )}
        </div>
      </Card></div>
    </Shell>
  );
}
