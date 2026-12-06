import * as React from "react";
import { Clock } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const MINUTES = Array.from({ length: 60 }, (_, i) => i);
const pad = (n: number) => String(n).padStart(2, "0");

interface TimePickerProps {
  /** Stored 24-hour "HH:MM" value. */
  value: string;
  onChange: (value: string) => void;
  ariaLabel: string;
  id?: string;
}

/** Custom 24-hour picker: a pill trigger opening hour/minute columns with emerald highlight. */
export function TimePicker({ value, onChange, ariaLabel, id }: TimePickerProps) {
  const t = useT();
  const [open, setOpen] = React.useState(false);
  const [hourPart = "0", minutePart = "0"] = value.split(":");
  const hour = Number(hourPart);
  const minute = Number(minutePart);
  const hourRef = React.useRef<HTMLButtonElement>(null);
  const minuteRef = React.useRef<HTMLButtonElement>(null);

  React.useEffect(() => {
    if (!open) return;
    const center = (item?: HTMLElement | null) => {
      const column = item?.parentElement;
      if (!item || !column) return;
      column.scrollTop = item.offsetTop - column.clientHeight / 2 + item.clientHeight / 2;
    };
    const frame = requestAnimationFrame(() => requestAnimationFrame(() => {
      center(hourRef.current);
      center(minuteRef.current);
    }));
    return () => cancelAnimationFrame(frame);
  }, [open]);

  const option = (selected: boolean) =>
    cn(
      "flex h-10 w-14 items-center justify-center rounded-lg text-sm font-semibold outline-none transition-colors",
      selected
        ? "bg-primary text-primary-foreground"
        : "text-foreground hover:bg-primary/10 focus-visible:bg-primary/10",
    );

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild aria-label={ariaLabel}>
        <Button
          type="button"
          id={id}
          variant="ghost"
          aria-label={ariaLabel}
          className="flex h-11 w-32 shrink-0 items-center gap-1 rounded-full border border-border bg-muted px-2 text-sm font-semibold text-foreground shadow-none hover:bg-muted"
        >
          <Clock aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-primary" />
          {pad(hour)}:{pad(minute)}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-auto min-w-56 p-3" aria-label={ariaLabel}>
        <div className="flex items-start gap-2">
          <div
            role="listbox"
            aria-label={t("timePickerHour")}
            className="relative max-h-60 overflow-y-auto overscroll-contain rounded-xl bg-dropdown p-1.5"
          >
            {HOURS.map((h) => (
              <button
                key={h}
                type="button"
                role="option"
                aria-selected={h === hour}
                ref={h === hour ? hourRef : undefined}
                className={option(h === hour)}
                onClick={() => onChange(`${pad(h)}:${pad(minute)}`)}
              >
                {pad(h)}
              </button>
            ))}
          </div>
          <div
            role="listbox"
            aria-label={t("timePickerMinute")}
            className="relative max-h-60 overflow-y-auto overscroll-contain rounded-xl bg-dropdown p-1.5"
          >
            {MINUTES.map((m) => (
              <button
                key={m}
                type="button"
                role="option"
                aria-selected={m === minute}
                ref={m === minute ? minuteRef : undefined}
                className={option(m === minute)}
                onClick={() => onChange(`${pad(hour)}:${pad(m)}`)}
              >
                {pad(m)}
              </button>
            ))}
          </div>
        </div>
        <Button type="button" className="mt-3 w-full rounded-full" onClick={() => setOpen(false)}>
          {t("timePickerDone")}
        </Button>
      </PopoverContent>
    </Popover>
  );
}
