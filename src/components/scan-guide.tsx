import { useNavigate } from "@tanstack/react-router";
import { Barcode, CheckCircle2, Clock, Eye, FileText, HelpCircle, PieChart, PlusCircle, Scan, ScanLine, Search, SlidersHorizontal, Sun, X, Zap } from "lucide-react";
import { useEffect, useState, type ComponentType } from "react";
import female from "@/assets/scan-guide-female.jpg";
import male from "@/assets/scan-guide-male.jpg";
import diverse from "@/assets/scan-guide-diverse.jpg";
import { useT, type TKey } from "@/lib/i18n";
import { useStore, type Gender } from "@/lib/store";
import { cn, useMounted } from "@/lib/utils";

const SEEN_KEY = "kalkumpel-scan-guide-seen";
const photos: Record<Gender, string> = { female, male, diverse };

/** Which photo matches the person's onboarding answer. */
export function guidePhotoFor(gender: Gender | undefined): string {
  return photos[gender ?? "diverse"] ?? diverse;
}

type Step = { title: TKey; bullets: [ComponentType<{ className?: string }>, TKey][] };
const steps: Step[] = [
  { title: "guide1Title", bullets: [[Scan, "guide1a"], [Sun, "guide1b"], [Eye, "guide1c"]] },
  { title: "guide2Title", bullets: [[ScanLine, "guide2a"], [Zap, "guide2b"], [PieChart, "guide2c"]] },
  { title: "guide3Title", bullets: [[CheckCircle2, "guide3a"], [PlusCircle, "guide3b"], [SlidersHorizontal, "guide3c"]] },
  { title: "guide4Title", bullets: [[Barcode, "guide4a"], [FileText, "guide4b"], [Search, "guide4c"]] },
];

export function ScanGuide() {
  const t = useT();
  const navigate = useNavigate();
  const mounted = useMounted();
  const gender = useStore((s) => s.profile.gender);
  const onboarded = useStore((s) => s.onboarded);
  const [open, setOpen] = useState(false);
  const [i, setI] = useState(0);

  useEffect(() => {
    if (!mounted || !onboarded) return;
    if (!localStorage.getItem(SEEN_KEY)) setOpen(true);
  }, [mounted, onboarded]);

  const close = () => {
    localStorage.setItem(SEEN_KEY, "1");
    setOpen(false);
    setI(0);
  };
  const step = steps[i]!;
  const last = i === steps.length - 1;

  return (
    <>
      <button
        type="button"
        onClick={() => { setI(0); setOpen(true); }}
        className="flex w-full items-center justify-center gap-2 rounded-3xl border border-border bg-card px-5 py-4 text-base font-semibold text-primary transition-colors hover:border-primary/50"
      >
        <HelpCircle className="h-5 w-5" /> {t("guideButton")}
      </button>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/40 sm:items-center" role="dialog" aria-modal="true" aria-label={t("guideButton")}>
          <div className="relative flex max-h-[95vh] w-full max-w-md flex-col overflow-y-auto rounded-t-3xl bg-card sm:rounded-3xl">
            <button type="button" onClick={close} aria-label={t("guideClose")} className="absolute right-3 top-3 z-10 rounded-full bg-card/90 p-2 text-foreground">
              <X className="h-4 w-4" />
            </button>
            <div className="relative h-64 shrink-0 overflow-hidden bg-muted">
              <Visual i={i} photo={guidePhotoFor(gender)} />
              <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-card to-transparent" />
            </div>
            <div className="px-6 pb-6 pt-2">
              <h2 className="text-center text-2xl font-bold text-foreground">{t(step.title)}</h2>
              <ul className="mt-5 space-y-4">
                {step.bullets.map(([Icon, k]) => (
                  <li key={k} className="flex items-center gap-3 text-foreground">
                    <Icon className="h-5 w-5 shrink-0 text-primary" /> <span>{t(k)}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-6 flex justify-center gap-2">
                {steps.map((_, d) => (
                  <span key={d} className={cn("h-2 w-2 rounded-full", d === i ? "bg-primary" : "bg-border")} />
                ))}
              </div>
              <button
                type="button"
                onClick={() => { if (last) { close(); void navigate({ to: "/erfassen" }); } else setI(i + 1); }}
                className="mt-5 w-full rounded-full bg-primary py-4 font-semibold text-primary-foreground"
              >
                {t(last ? "guideScanNow" : "guideNext")}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function Visual({ i, photo }: { i: number; photo: string }) {
  const t = useT();
  if (i === 0) return <img src={photo} alt="" width={896} height={768} className="h-full w-full object-cover object-top" />;
  if (i === 1)
    return (
      <div className="flex h-full items-center justify-center p-6">
        <div className="w-60 rounded-2xl border border-border bg-card p-4 shadow-md">
          <p className="text-xs text-muted-foreground">{t("guideSampleTime")}</p>
          <p className="mt-1 font-bold text-foreground">{t("guideSampleMeal")}</p>
          <p className="mt-2 text-3xl font-bold text-primary">520 <span className="text-sm font-medium text-muted-foreground">kcal</span></p>
          <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
            <div className="rounded-lg bg-muted p-1.5"><p className="font-bold text-protein">32 g</p><p className="text-muted-foreground">{t("protein")}</p></div>
            <div className="rounded-lg bg-muted p-1.5"><p className="font-bold text-carbs">48 g</p><p className="text-muted-foreground">{t("carbs")}</p></div>
            <div className="rounded-lg bg-muted p-1.5"><p className="font-bold text-fat">18 g</p><p className="text-muted-foreground">{t("fat")}</p></div>
          </div>
        </div>
      </div>
    );
  if (i === 2)
    return (
      <div className="flex h-full items-center justify-center p-6">
        <div className="w-64 space-y-2 rounded-2xl border border-border bg-card p-4 shadow-md">
          {[["guideSampleItem1", 120], ["guideSampleItem2", 75]].map(([k, g]) => (
            <div key={k} className="rounded-xl bg-muted p-2.5">
              <p className="text-sm font-medium text-foreground">{t(k as TKey)}</p>
              <div className="mt-1.5 flex items-center gap-2">
                <div className="h-1.5 flex-1 rounded-full bg-border"><div className="h-full rounded-full bg-primary" style={{ width: `${Number(g) / 2}%` }} /></div>
                <span className="text-xs text-muted-foreground">{g} g</span>
              </div>
            </div>
          ))}
          <p className="flex items-center justify-center gap-1 rounded-xl border border-dashed border-border py-2 text-xs text-foreground"><PlusCircle className="h-3.5 w-3.5" /> {t("addSide")}</p>
        </div>
      </div>
    );
  return (
    <div className="flex h-full items-center justify-center">
      <div className="relative flex h-40 w-56 items-center justify-center">
        {["left-0 top-0 border-l-4 border-t-4 rounded-tl-xl", "right-0 top-0 border-r-4 border-t-4 rounded-tr-xl", "bottom-0 left-0 border-b-4 border-l-4 rounded-bl-xl", "bottom-0 right-0 border-b-4 border-r-4 rounded-br-xl"].map((c) => (
          <span key={c} className={cn("absolute h-8 w-8 border-primary", c)} />
        ))}
        <div className="rounded-lg bg-card px-5 py-3 shadow-md"><Barcode className="h-14 w-28 text-foreground" strokeWidth={1.2} /><Clock className="hidden" /></div>
      </div>
    </div>
  );
}
