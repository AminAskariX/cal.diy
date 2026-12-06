import { describe, expect, it } from "vitest";
import {
  formatGregorianMonthForPersian,
  formatPersianDate,
  formatPersianDay,
  formatPersianMonthSpan,
  getPersianDateParts,
  getPersianMonthGrid,
  civilToLocalDate,
  localDateToCivil,
  isPersianLocale,
} from "./persianCalendar";

describe("Persian civil calendar", () => {
  it.each([
    ["2024-03-19", { year: 1402, month: 12, day: 29 }],
    ["2024-03-20", { year: 1403, month: 1, day: 1 }],
    ["2025-03-20", { year: 1403, month: 12, day: 30 }],
    ["2025-03-21", { year: 1404, month: 1, day: 1 }],
    ["2026-03-21", { year: 1405, month: 1, day: 1 }],
  ] as const)("converts %s without timezone drift", (iso, expected) => {
    expect(getPersianDateParts(iso)).toEqual(expected);
  });
  it("uses Persian digits and month names for presentation", () => {
    expect(formatPersianDay("2024-03-20")).toBe("۱");
    expect(formatPersianDate("2024-03-20")).toContain("فروردین");
    expect(formatGregorianMonthForPersian("2024-03-20")).toContain("مارس");
    expect(formatPersianMonthSpan("2024-03-01", "2024-03-31")).toContain("اسفند");
    expect(formatPersianMonthSpan("2024-03-01", "2024-03-31")).toContain("فروردین");
  });
  it("rejects normalized or invalid ISO dates", () => {
    for (const iso of ["2024-02-30", "2024-13-01", "2024-3-20", "invalid"]) {
      expect(() => getPersianDateParts(iso)).toThrow(RangeError);
    }
  });
  it("only opts Persian language variants into the Persian calendar display", () => {
    expect(isPersianLocale("fa")).toBe(true);
    expect(isPersianLocale("fa-IR")).toBe(true);
    expect(isPersianLocale("FA-af")).toBe(true);
    expect(isPersianLocale("ar")).toBe(false);
    expect(isPersianLocale("en")).toBe(false);
    expect(isPersianLocale(undefined)).toBe(false);
  });
});

describe("Solar Hijri month grid", () => {
  it("uses the actual Persian month boundaries and Saturday-first padding", () => {
    const grid = getPersianMonthGrid("2026-03-25");
    expect(grid.dates).toHaveLength(31);
    expect(grid.dates[0]).toBe("2026-03-21");
    expect(grid.dates.at(-1)).toBe("2026-04-20");
    expect(grid.padding).toBe(0);
    expect(grid.previous).toBe("2026-03-20");
    expect(grid.next).toBe("2026-04-21");
  });
  it("handles both 29-day and 30-day Esfand", () => {
    expect(getPersianMonthGrid("2024-03-01").dates).toHaveLength(29);
    expect(getPersianMonthGrid("2025-03-01").dates).toHaveLength(30);
  });
  it("round trips native date picker values as local civil dates", () => {
    for (const iso of ["2024-03-20", "2024-03-31", "2024-10-27", "2025-03-21"]) {
      expect(localDateToCivil(civilToLocalDate(iso))).toBe(iso);
    }
  });
});
