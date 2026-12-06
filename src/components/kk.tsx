import { Link } from "@tanstack/react-router";
import { Home, Plus, TrendingUp, User } from "lucide-react";
import type { ReactNode } from "react";
import brandLogo from "@/assets/kalkumpel-logo-cropped.png.asset.json";
import logo from "@/assets/logo.png";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function Logo({ size = 40 }: { size?: number }) {
  return <img src={logo} alt="Kalkumpel" width={size} height={size} style={{ width: size, height: size }} />;
}

export function BrandLogo({ height = 38 }: { height?: number }) {
  return (
    <span className="brand-mark inline-flex items-center rounded-lg pl-px pr-2 py-1.5">
      <img src={brandLogo.url} alt="Kalkumpel" style={{ height, width: "auto" }} />
    </span>
  );
}

export function Shell({
  children,
  nav = true,
  brand = false,
  brandRight,
}: {
  children: ReactNode;
  nav?: boolean;
  brand?: boolean;
  brandRight?: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background">
      <div className={cn("mx-auto min-h-screen w-full max-w-md px-5 pt-6", nav ? "pb-28" : "pb-8")}>
        {brand && (
          <header className="mb-5 flex items-center justify-between gap-3">
            <BrandLogo />
            {brandRight}
          </header>
        )}
        {children}
      </div>
      {nav && <BottomNav />}
    </div>
  );
}

function BottomNav() {
  const t = useT();
  const items = [
    { to: "/heute", icon: Home, label: t("today") },
    { to: "/erfassen", icon: Plus, label: t("log") },
    { to: "/fortschritt", icon: TrendingUp, label: t("progress") },
    { to: "/einstellungen", icon: User, label: t("settings") },
  ] as const;
  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-card/90 backdrop-blur-lg">
      <div className="mx-auto flex max-w-md justify-around px-2 pb-[max(env(safe-area-inset-bottom),0.5rem)] pt-2">
        {items.map(({ to, icon: Icon, label }) => (
          <Link
            key={to}
            to={to}
            className="flex flex-1 flex-col items-center gap-1 rounded-xl py-1.5 text-xs text-muted-foreground"
            activeProps={{ className: "text-primary" }}
          >
            <Icon className="h-6 w-6" />
            {label}
          </Link>
        ))}
      </div>
    </nav>
  );
}

export function Ring({
  value,
  max,
  size = 180,
  stroke = 14,
  color = "var(--primary)",
  children,
}: {
  value: number;
  max: number;
  size?: number;
  stroke?: number;
  color?: string;
  children?: ReactNode;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.min(1, max > 0 ? value / max : 0);
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} stroke="var(--muted)" strokeWidth={stroke} fill="none" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct)}
          style={{ transition: "stroke-dashoffset 0.8s ease" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">{children}</div>
    </div>
  );
}

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("rounded-3xl border border-border bg-card p-5", className)}>{children}</div>;
}

export function Choice({
  selected,
  onClick,
  title,
  desc,
  icon,
}: {
  selected: boolean;
  onClick: () => void;
  title: string;
  desc?: string | undefined;
  icon?: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition-colors",
        selected ? "border-primary bg-accent" : "border-border bg-card hover:border-primary/40",
      )}
    >
      {icon != null &&
        (typeof icon === "string" ? (
          <span className="text-2xl">{icon}</span>
        ) : (
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-muted text-primary">{icon}</span>
        ))}
      <span className="flex-1">
        <span className="block text-lg font-medium text-foreground">{title}</span>
        {desc && <span className="block text-sm text-muted-foreground">{desc}</span>}
      </span>
      <span
        className={cn(
          "h-6 w-6 shrink-0 rounded-full border-2",
          selected ? "border-primary bg-primary shadow-[inset_0_0_0_3px_var(--card)]" : "border-muted-foreground/40",
        )}
      />
    </button>
  );
}

export function PrimaryButton({ className, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={cn(
        "w-full rounded-full bg-primary py-4 text-lg font-semibold text-primary-foreground transition-colors hover:opacity-90 disabled:cursor-not-allowed disabled:bg-disabled disabled:hover:opacity-100",
        className,
      )}
    />
  );
}

export const macroColors = {
  protein: "var(--protein)",
  carbs: "var(--carbs)",
  fat: "var(--fat)",
};
