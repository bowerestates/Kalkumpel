import { Lock } from "lucide-react";
import shieldAsset from "@/assets/badge-shield.png.asset.json";
import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { readPreferences } from "@/lib/preferences";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { BADGES, COMING_SOON, GROUPS, badgeProgress, groupColor, type BadgeDef, type BadgeId } from "@/lib/badges";
import { useFormat } from "@/lib/format";
import { useT, type TKey } from "@/lib/i18n";
import { setState, useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

/** Hue shift from the shield's mint artwork to each group's accent colour. */
const groupHue: Record<BadgeDef["group"], number> = {
  streak: -100, meals: 0, target: 40, water: 70, weight: -75, fun: 135, friends: -150,
};
const tier = (b: BadgeDef) => BADGES.filter((x) => x.group === b.group).indexOf(b);

/** Shared flame-shield emblem for every badge; tinted per group, greyed when locked. */
export function BadgeMedal({ badge, earned, size = 64 }: { badge: BadgeDef; earned: boolean; size?: number }) {
  const color = groupColor[badge.group];
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      <img
        src={shieldAsset.url}
        alt=""
        draggable={false}
        className="h-full w-full object-contain"
        style={{
          filter: earned
            ? `hue-rotate(${groupHue[badge.group]}deg) saturate(1.15) drop-shadow(0 3px 8px color-mix(in oklch, ${color} 45%, transparent))`
            : "grayscale(1) opacity(0.4)",
        }}
      />
      {!earned && <Lock className="absolute text-muted-foreground" style={{ width: size * 0.26, height: size * 0.26, bottom: 0, right: size * 0.08 }} strokeWidth={2.5} />}
      {earned && tier(badge) > 0 && (
        <span className="absolute -bottom-1 rounded-full px-1.5 text-[10px] font-bold text-foreground" style={{ background: color }}>{"★".repeat(Math.min(3, tier(badge)))}</span>
      )}
    </div>
  );
}

/** Compact link to earned badges; the existing emblem remains the entry point. */
export function BadgeSummary() {
  const t = useT();
  const F = useFormat();
  const earned = useStore((s) => s.badges);
  const count = BADGES.filter((b) => earned?.[b.id]).length;
  return (
    <Button asChild variant="ghost" className="h-full min-h-36 w-full flex-col gap-1 whitespace-normal rounded-3xl border border-border bg-card p-4 text-center hover:bg-accent/40">
      <Link to="/erfolge" aria-label={`${t("badgesEarned")}: ${F.num(count)}`}>
        <img src={shieldAsset.url} alt="" className="h-12 w-12 object-contain" />
        <span className="text-2xl font-extrabold leading-none text-foreground">{F.num(count)}</span>
        <span className="text-xs font-medium text-muted-foreground">{t("badgesEarned")}</span>
      </Link>
    </Button>
  );
}

/** Shared progress summary + grouped grid; hover/focus explains, tap opens details. */
export function BadgeGrid({ earnedOnly = false }: { earnedOnly?: boolean }) {
  const t = useT();
  const F = useFormat();
  const s = useStore((x) => x);
  const earned = s.badges ?? {};
  const progress = badgeProgress(s);
  const [open, setOpen] = useState<BadgeDef | null>(null);
  const count = BADGES.filter((b) => earned[b.id]).length;
  const visible = BADGES.filter((b) => !earnedOnly || earned[b.id]);
  const openEarnedDate = open ? earned[open.id] : undefined;

  return (
    <TooltipProvider delayDuration={150} skipDelayDuration={100}>
    <>
      <div className="flex items-baseline justify-between">
        <h2 className="font-bold text-foreground">{t("badgesTitle")}</h2>
        <span className="text-xs text-muted-foreground">{t("badgesCount", { n: F.num(count), total: F.num(BADGES.length) })}</span>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
        <div className="h-full rounded-full bg-primary" style={{ width: `${(count / BADGES.length) * 100}%` }} />
      </div>
      {visible.length === 0 && <p className="py-12 text-center text-sm text-muted-foreground">{t("badgesEmpty")}</p>}
      {GROUPS.filter((g) => visible.some((b) => b.group === g)).map((g) => (
        <div key={g} className="mt-5">
          <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide" style={{ color: groupColor[g] }}>
            {t(`bg_${g}` as TKey)}
            {COMING_SOON.includes(g) && <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] normal-case text-muted-foreground">{t("badgeComingSoon")}</span>}
          </p>
          <div className="grid grid-cols-3 gap-3">
            {visible.filter((b) => b.group === g).map((b) => (
              <Tooltip key={b.id}>
                <TooltipTrigger asChild>
                  <Button variant="ghost" type="button" onClick={() => setOpen(b)} className="h-auto min-h-24 flex-col gap-1.5 whitespace-normal rounded-2xl p-2 text-center hover:bg-muted/50">
                    <BadgeMedal badge={b} earned={!!earned[b.id]} size={56} />
                    <span className={cn("text-xs font-semibold leading-tight", earned[b.id] ? "text-foreground" : "text-muted-foreground")}>{t(`badge_${b.id}` as TKey)}</span>
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="top" className="max-w-[220px] rounded-xl border border-border bg-popover px-3 py-2 text-popover-foreground">
                  <p className="font-bold">{t(`badge_${b.id}` as TKey)}</p>
                  <p className="mt-0.5 text-[11px] leading-snug text-muted-foreground">{t(`badgeDesc_${b.id}` as TKey)}</p>
                </TooltipContent>
              </Tooltip>
            ))}
          </div>
          {g === "friends" && (
            <Link to="/einladen" className="mt-2 block rounded-full border border-badge-rose/40 py-2 text-center text-sm font-semibold text-foreground">{t("inviteFriends")}</Link>
          )}
        </div>
      ))}
      <Dialog open={!!open} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="max-w-xs rounded-3xl text-center">
          {open && (
            <div className="flex flex-col items-center gap-3 pt-2">
              <BadgeMedal badge={open} earned={!!earned[open.id]} size={88} />
              <DialogTitle className="text-xl">{t(`badge_${open.id}` as TKey)}</DialogTitle>
              <DialogDescription>{t(`badgeDesc_${open.id}` as TKey)}</DialogDescription>
              <p className="text-xs font-semibold" style={{ color: earned[open.id] ? groupColor[open.group] : undefined }}>
                {openEarnedDate
                  ? t("badgeEarnedOn", { date: F.date(openEarnedDate.slice(0, 10)) })
                  : COMING_SOON.includes(open.group)
                    ? t("badgeComingSoon")
                    : open.goal > 1 ? t("badgeProgressLbl", { v: F.num(Math.min(progress[open.id], open.goal), open.group === "weight" ? 1 : 0), g: F.num(open.goal, open.group === "weight" ? 1 : 0) }) : t("badgeLocked")}
              </p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
    </TooltipProvider>
  );
}

/** Unlock pop-up: shows queued badges one at a time. */
export function BadgeCelebration() {
  const t = useT();
  const enabled = useStore(s => readPreferences(s.profile.onboardingDetails?.preferences).badgeCelebrations);
  const firstId = useStore((s) => s.badgeQueue?.[0]);
  useEffect(() => {
    if (!enabled && firstId) setState({ badgeQueue: [] });
  }, [enabled, firstId]);
  const badge = BADGES.find((b) => b.id === firstId);
  const next = () => setState((s) => ({ badgeQueue: (s.badgeQueue ?? []).slice(1) }));
  if (!badge || !enabled) return null;
  const color = groupColor[badge.group];
  return (
    <Dialog open onOpenChange={(o) => !o && next()}>
      <DialogContent className="max-w-xs rounded-3xl text-center">
        <div className="flex flex-col items-center gap-3 pt-4">
          <div className="rounded-full p-4" style={{ background: `radial-gradient(circle, color-mix(in oklch, ${color} 28%, transparent), transparent 70%)` }}>
            <BadgeMedal badge={badge} earned size={104} />
          </div>
          <p className="text-xs font-bold uppercase tracking-wider" style={{ color }}>{t("badgeUnlocked")}</p>
          <DialogTitle className="text-2xl">{t(`badge_${badge.id}` as TKey)}</DialogTitle>
          <DialogDescription>{t(`badgeDesc_${badge.id}` as TKey)}</DialogDescription>
          <button type="button" onClick={next} className="mt-2 w-full rounded-2xl py-3.5 font-bold text-foreground" style={{ background: color }}>{t("badgeContinue")}</button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
