// @vitest-environment jsdom
// Isolated component interaction tests. No server, real reservations, or external email calls.
import React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { civilToLocalDate, localDateToCivil } from "../../packages/lib/persianCalendar";
import { PersianRangeCalendar } from "../../packages/ui/components/form/date-range-picker/PersianRangeCalendar";
import { PersianBookingCalendar } from "../../apps/web/modules/bookings/components/PersianBookingCalendar";

afterEach(cleanup);

function getDate(container: HTMLElement, iso: string) {
  const button = container.querySelector<HTMLButtonElement>(`button[data-date="${iso}"]`);
  if (!button) throw new Error("Missing date: " + iso);
  return button;
}

describe("Persian range calendar interactions", () => {
  it("renders a real Solar Hijri month, respects civil limits and selects the exact Gregorian day", () => {
    const onDayClick = vi.fn();
    const { container } = render(<PersianRangeCalendar
      dates={{ startDate: civilToLocalDate("2026-03-21") }}
      fromDate={civilToLocalDate("2026-03-23")}
      toDate={civilToLocalDate("2026-04-04")}
      onDayClick={onDayClick} onDayMouseEnter={() => {}} onDayMouseLeave={() => {}}
    />);
    expect(container.querySelector("[dir=rtl]")).not.toBeNull();
    expect(container.querySelectorAll("button[data-date]")).toHaveLength(31);
    expect(getDate(container, "2026-03-21").disabled).toBe(true);
    expect(getDate(container, "2026-04-05").disabled).toBe(true);
    fireEvent.click(getDate(container, "2026-04-04"));
    expect(localDateToCivil(onDayClick.mock.calls[0][0])).toBe("2026-04-04");
    expect(screen.getByRole("button", { name: "ماه قبل" }).hasAttribute("disabled")).toBe(true);
    expect(screen.getByRole("button", { name: "ماه بعد" }).hasAttribute("disabled")).toBe(true);
  });
  it("moves focus across Persian month boundaries using RTL keyboard navigation", () => {
    const { container } = render(<PersianRangeCalendar
      dates={{ startDate: civilToLocalDate("2026-04-20") }}
      fromDate={civilToLocalDate("2026-03-21")}
      onDayClick={() => {}} onDayMouseEnter={() => {}} onDayMouseLeave={() => {}}
    />);
    const day = getDate(container, "2026-04-20");
    day.focus();
    fireEvent.keyDown(day, { key: "ArrowLeft" });
    expect(document.activeElement).toBe(getDate(container, "2026-04-21"));
    expect(getDate(container, "2026-04-21").tabIndex).toBe(0);
    fireEvent.keyDown(getDate(container, "2026-04-21"), { key: "ArrowRight" });
    expect(document.activeElement).toBe(getDate(container, "2026-04-20"));
  });
});

describe("Persian booking calendar interactions", () => {
  const base = { anchor: "2026-03-21", today: "2026-03-23", selectedDate: null, onNavigate: vi.fn(), onSelect: vi.fn() };
  const slots = {
    "2026-03-22": [{ time: "2026-03-22T09:00:00Z" }],
    "2026-03-23": [{ time: "2026-03-23T09:00:00Z" }],
    "2026-03-24": [{ time: "2026-03-24T09:00:00Z", away: true }],
    "2026-03-25": [{ time: "2026-03-25T09:00:00Z", away: true, showNotePublicly: true }],
    "2026-04-04": [{ time: "2026-04-04T09:00:00Z" }],
  } as React.ComponentProps<typeof PersianBookingCalendar>["slots"];

  it("uses only actual available days, includes April days within Farvardin and rejects past days", () => {
    const onSelect = vi.fn();
    const onNavigate = vi.fn();
    const { container } = render(<PersianBookingCalendar {...base} slots={slots} onSelect={onSelect} onNavigate={onNavigate} />);
    expect(getDate(container, "2026-03-22").disabled).toBe(true);
    expect(getDate(container, "2026-03-24").disabled).toBe(true);
    expect(getDate(container, "2026-03-25").disabled).toBe(false);
    expect(getDate(container, "2026-03-23").getAttribute("aria-current")).toBe("date");
    fireEvent.click(getDate(container, "2026-04-04"));
    expect(onSelect).toHaveBeenCalledWith("2026-04-04");
    fireEvent.click(screen.getByTestId("incrementMonth"));
    expect(onNavigate).toHaveBeenCalledWith("2026-04-21");
  });
  it("blocks stale slots during loading and errors and distinguishes the two states", () => {
    const onSelect = vi.fn();
    const { container, rerender } = render(<PersianBookingCalendar {...base} slots={slots} isLoading onSelect={onSelect} />);
    expect(getDate(container, "2026-03-23").disabled).toBe(true);
    expect(screen.getByRole("status").textContent).toBe("loading");
    rerender(<PersianBookingCalendar {...base} slots={slots} isError onSelect={onSelect} />);
    expect(getDate(container, "2026-03-23").disabled).toBe(true);
    expect(screen.getByRole("alert").textContent).toBe("slots_load_fail");
    fireEvent.click(getDate(container, "2026-03-23"));
    expect(onSelect).not.toHaveBeenCalled();
  });
});
