import { afterEach, describe, expect, it } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { DecimalInput } from "@/components/decimal-input";
import { makeFormat, parseDecimal } from "@/lib/format";
import { resetStore, setState } from "@/lib/store";

afterEach(() => { cleanup(); resetStore(); });
describe("selected-language formatting", () => {
  it("formats calories, weights, decimals and currency in both languages", () => {
    const de = makeFormat("de"), en = makeFormat("en");
    expect(de.kcal(2150)).toBe("2.150 kcal");
    expect(en.kcal(2150)).toBe("2,150 kcal");
    expect(de.kg(75.5)).toBe("75,5 kg");
    expect(en.kg(75.5)).toBe("75.5 kg");
    expect(de.decimal(12.25)).toBe("12,25");
    expect(en.decimal(12.25)).toBe("12.25");
    expect(de.currency(34.99).replace(/\s/g, " ")).toBe("34,99 €");
    expect(en.currency(34.99)).toBe("€34.99");
  });
  it("formats calendar dates without shifting the stored day", () => {
    expect(makeFormat("de").date("2026-10-11")).toBe("11.10.2026");
    expect(makeFormat("en").date("2026-10-11")).toBe("11/10/2026");
    expect(makeFormat("de").dateLong(new Date(2026, 9, 11))).toBe("11. Oktober 2026");
  });
  it("parses comma/dot and rejects malformed input", () => {
    for (const value of ["75,5", "75.5", " 75,5 "]) expect(parseDecimal(value)).toBe(75.5);
    for (const value of ["", "abc", "1,2.3", "-2", "Infinity"]) expect(Number.isNaN(parseDecimal(value))).toBe(true);
  });
  it("keeps typing drafts, accepts both separators and preserves valid values after invalid edits", () => {
    function Harness() {
      const [value, setValue] = useState<number | null>(75.5);
      return <><DecimalInput aria-label="amount" value={value} onValueChange={setValue} /><output>{value}</output></>;
    }
    setState({ lang: "de" }); render(<Harness />);
    const input = screen.getByLabelText("amount");
    expect(input).toHaveValue("75,5");
    fireEvent.focus(input); fireEvent.change(input, { target: { value: "12," } });
    expect(input).toHaveValue("12,");
    fireEvent.change(input, { target: { value: "12,25" } }); fireEvent.blur(input);
    expect(screen.getByRole("status")).toHaveTextContent("12.25");
    fireEvent.focus(input); fireEvent.change(input, { target: { value: "oops" } }); fireEvent.blur(input);
    expect(input).toHaveValue("12,25");
    act(() => setState({ lang: "en" }));
    expect(input).toHaveValue("12.25");
  });
});