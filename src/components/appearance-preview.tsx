import { cn } from "@/lib/utils";

/** Miniature app screen: header line, calorie ring and macro chips, drawn with the
 * tokens of whichever theme the wrapper requests. */
function MiniScreen({ className }: { className?: string }) {
  return (
    <div className={cn("flex h-full w-full flex-col overflow-hidden rounded-lg border border-border bg-background px-1.5 py-1.5", className)}>
      <div className="flex items-center justify-between">
        <div className="h-1.5 w-6 rounded-full bg-foreground/70" />
        <div className="h-2 w-2 rounded-full bg-primary" />
      </div>
      <div className="mx-auto my-1 h-5 w-5 shrink-0 rounded-full border-2 border-muted border-t-primary" />
      <div className="h-1 w-full rounded-full bg-muted" />
      <div className="mt-1 flex gap-0.5">
        <div className="h-1.5 flex-1 rounded-full bg-protein/80" />
        <div className="h-1.5 flex-1 rounded-full bg-carbs/80" />
        <div className="h-1.5 flex-1 rounded-full bg-fat/80" />
      </div>
    </div>
  );
}

/** Visual labels for the appearance choice: light screen, dark screen, or both for "system". */
export function AppearancePreview({ variant, className }: { variant: "system" | "light" | "dark"; className?: string }) {
  if (variant === "system") {
    return (
      <div className={cn("relative h-full w-full", className)}>
        <MiniScreen className="light absolute left-0 top-0 h-[78%] w-[78%]" />
        <MiniScreen className="dark absolute bottom-0 right-0 h-[78%] w-[78%]" />
      </div>
    );
  }
  return <MiniScreen className={cn(variant === "dark" ? "dark" : "light", className)} />;
}
