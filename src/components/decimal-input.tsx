import { useEffect, useState, type InputHTMLAttributes } from "react";
import { parseDecimal, useFormat } from "@/lib/format";

/** Keep a decimal draft while typing; commit only finite, nonnegative values. */
export function DecimalInput({ value, onValueChange, nullable = false, ...props }: Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "type"> & {
  value: number | null; onValueChange: (value: number | null) => void; nullable?: boolean;
}) {
  const F = useFormat();
  const formatted = value === null ? "" : F.decimal(value, false);
  const [draft, setDraft] = useState(formatted);
  const [focused, setFocused] = useState(false);
  useEffect(() => { if (!focused) setDraft(formatted); }, [formatted, focused]);
  return <input {...props} type="text" inputMode="decimal" value={draft}
    onFocus={() => setFocused(true)}
    onChange={event => {
      const text = event.target.value;
      setDraft(text);
      if (text.trim() === "" && nullable) { onValueChange(null); return; }
      const parsed = parseDecimal(text);
      if (Number.isFinite(parsed) && parsed >= 0) onValueChange(parsed);
    }}
    onBlur={() => { setFocused(false); setDraft(formatted); }} />;
}