"use client";

import {
  civilToLocalDate,
  formatPersianDate,
  formatPersianDay,
  formatPersianMonth,
  getPersianMonthGrid,
  localDateToCivil,
  shiftCivilDate,
} from "@calcom/lib/persianCalendar";
import classNames from "@calcom/ui/classNames";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";

type Props = {
  dates: { startDate?: Date; endDate?: Date };
  fromDate?: Date;
  toDate?: Date;
  disabled?: boolean;
  onDayClick: (date: Date) => void;
  onDayMouseEnter: (date: Date) => void;
  onDayMouseLeave: () => void;
  hoverRange?: { from: Date; to: Date };
  testId?: string;
};

const weekdays = ["ش", "ی", "د", "س", "چ", "پ", "ج"];
const fullWeekdays = ["شنبه", "یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه"];

export function PersianRangeCalendar({
  dates, fromDate, toDate, disabled, onDayClick, onDayMouseEnter, onDayMouseLeave, hoverRange, testId,
}: Props) {
  const lower = fromDate ? localDateToCivil(fromDate) : undefined;
  const upper = toDate ? localDateToCivil(toDate) : undefined;
  const start = dates.startDate ? localDateToCivil(dates.startDate) : undefined;
  const end = dates.endDate ? localDateToCivil(dates.endDate) : undefined;
  const today = localDateToCivil(new Date());
  const [anchor, setAnchor] = useState(() => {
    const initial = start ?? today;
    if (lower && initial < lower) return lower;
    if (upper && initial > upper) return upper;
    return initial;
  });
  const month = getPersianMonthGrid(anchor);
  const dayButtons = useRef(new Map<string, HTMLButtonElement>());
  const pendingFocus = useRef<string | null>(null);
  const [focusedDate, setFocusedDate] = useState<string | null>(null);
  useEffect(() => {
    if (pendingFocus.current) {
      dayButtons.current.get(pendingFocus.current)?.focus();
      pendingFocus.current = null;
    }
  }, [anchor]);
  const focusDate = (iso: string) => {
    if (disabled || (lower && iso < lower) || (upper && iso > upper)) return;
    setFocusedDate(iso);
    if (month.dates.includes(iso)) dayButtons.current.get(iso)?.focus();
    else {
      pendingFocus.current = iso;
      setAnchor(iso);
    }
  };
  const handleDayKeyDown = (event: KeyboardEvent<HTMLButtonElement>, iso: string) => {
    const index = month.dates.indexOf(iso);
    const weekday = (month.padding + index) % 7;
    const offsets: Record<string, number> = {
      ArrowRight: -1, ArrowLeft: 1, ArrowUp: -7, ArrowDown: 7,
      Home: -weekday, End: 6 - weekday,
    };
    if (Object.hasOwn(offsets, event.key)) {
      event.preventDefault();
      focusDate(shiftCivilDate(iso, offsets[event.key]));
    } else if (event.key === "PageUp" || event.key === "PageDown") {
      event.preventDefault();
      const next = getPersianMonthGrid(event.key === "PageUp" ? month.previous : month.next);
      const target = next.dates[Math.min(index, next.dates.length - 1)];
      focusDate(lower && target < lower ? lower : upper && target > upper ? upper : target);
    }
  };
  const hoverStart = hoverRange ? localDateToCivil(hoverRange.from) : undefined;
  const hoverEnd = hoverRange ? localDateToCivil(hoverRange.to) : undefined;
  const isDisabled = (iso: string) => Boolean(disabled || (lower && iso < lower) || (upper && iso > upper));

  const activeTab = [focusedDate, start, today, ...month.dates].find(
    (date): date is string => Boolean(date && month.dates.includes(date) && !isDisabled(date))
  );

  return (
    <div lang="fa" dir="rtl" data-testid={testId} className="w-72 max-w-full p-3" onMouseLeave={onDayMouseLeave}>
      <div className="mb-3 flex items-center justify-between gap-2">
        <button type="button" aria-label="ماه قبل" disabled={Boolean(disabled || (lower && month.previous < lower))}
          className="hover:bg-emphasis rounded-md p-2 disabled:opacity-40"
          onClick={() => setAnchor(month.previous)}>›</button>
        <span aria-live="polite" className="text-emphasis text-sm font-semibold">{formatPersianMonth(anchor)}</span>
        <button type="button" aria-label="ماه بعد" disabled={Boolean(disabled || (upper && month.next > upper))}
          className="hover:bg-emphasis rounded-md p-2 disabled:opacity-40"
          onClick={() => setAnchor(month.next)}>‹</button>
      </div>
      <div role="group" aria-label="روزهای ماه شمسی" className="grid grid-cols-7 gap-1 text-center">
        {weekdays.map((day, i) => <span key={day} title={fullWeekdays[i]} className="text-subtle py-1 text-xs">{day}</span>)}
        {Array.from({ length: month.padding }, (_, i) => <span aria-hidden key={i} />)}
        {month.dates.map((iso) => {
          const endpoint = iso === start || iso === end;
          const inRange = Boolean(start && end && iso >= start && iso <= end);
          const hovered = Boolean(hoverStart && hoverEnd && iso >= hoverStart && iso <= hoverEnd);
          return (
            <button type="button" key={iso} data-date={iso}
              ref={(element) => { if (element) dayButtons.current.set(iso, element); else dayButtons.current.delete(iso); }}
              tabIndex={activeTab === iso ? 0 : -1}
              onFocus={() => setFocusedDate(iso)}
              onKeyDown={(event) => handleDayKeyDown(event, iso)}
              aria-label={formatPersianDate(iso) + " / " + iso}
              aria-pressed={endpoint || inRange}
              aria-current={iso === today ? "date" : undefined}
              disabled={isDisabled(iso)}
              className={classNames(
                "aspect-square rounded-md text-sm font-medium hover:bg-emphasis focus-visible:outline-2 disabled:cursor-not-allowed disabled:opacity-40",
                endpoint ? "bg-inverted text-inverted" : inRange || hovered ? "bg-emphasis text-emphasis" : "text-default",
                iso === today && !endpoint && "ring-1 ring-inset ring-current"
              )}
              onClick={() => onDayClick(civilToLocalDate(iso))}
              onMouseEnter={() => onDayMouseEnter(civilToLocalDate(iso))}>
              {formatPersianDay(iso)}
            </button>
          );
        })}
      </div>
    </div>
  );
}
