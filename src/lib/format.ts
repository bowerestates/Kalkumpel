import { getState, useStore, type Lang } from "./store";

/** Locale-aware formatting tied to the selected app language. */
export const localeOf = (lang: Lang) => (lang === "en" ? "en-GB" : "de-DE");

export function makeFormat(lang: Lang) {
  const locale = localeOf(lang);
  const num = (n: number, digits = 0) =>
    new Intl.NumberFormat(locale, { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(n);
  return {
    locale,
    num,
    decimal: (n: number, useGrouping = true) => new Intl.NumberFormat(locale, { maximumFractionDigits: 2, useGrouping }).format(n),
    currency: (n: number) => new Intl.NumberFormat(locale, { style: "currency", currency: "EUR" }).format(n),
    kcal: (n: number) => `${num(Math.round(n))} kcal`,
    kg: (n: number) => `${num(n, 1)} kg`,
    /** dd.mm.yyyy (de) / dd/mm/yyyy (en) */
    date: (d: Date | string) =>
      new Intl.DateTimeFormat(locale, { day: "2-digit", month: "2-digit", year: "numeric" }).format(typeof d === "string" ? calendarDate(d) : d),
    dateLong: (d: Date, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric" }) =>
      new Intl.DateTimeFormat(locale, opts).format(d),
  };
}

/** Date-only stored keys are calendar days, not UTC instants. */
export function calendarDate(value: string) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [year, month, day] = value.split("-").map(Number);
    if (year !== undefined && month !== undefined && day !== undefined) return new Date(year, month - 1, day);
  }
  return new Date(value);
}

export const useFormat = () => makeFormat(useStore((s) => s.lang));
export const getFormat = () => makeFormat(getState().lang);

/** Accepts "75,5" or "75.5"; returns NaN when invalid. */
export function parseDecimal(input: string): number {
  const s = input.trim().replace(/\s/g, "").replace(",", ".");
  return s === "" || !/^\d*\.?\d+$/.test(s) ? NaN : Number(s);
}
