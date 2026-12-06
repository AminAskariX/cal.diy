"use client";

import dayjs from "@calcom/dayjs";
import type { DatePickerClassNames } from "@calcom/features/bookings/Booker/types";
import type { Slots } from "@calcom/features/bookings/types";
import { Day } from "@calcom/features/calendars/components/DatePicker";
import { useLocale } from "@calcom/lib/hooks/useLocale";
import { formatPersianMonth, getPersianMonthGrid } from "@calcom/lib/persianCalendar";
import { weekdayNames } from "@calcom/lib/weekday";
import cn from "@calcom/ui/classNames";
import { Button } from "@calcom/ui/components/button";

type Props = {
  anchor: string;
  today: string;
  selectedDate: string | null;
  slots?: Slots;
  isLoading?: boolean;
  isError?: boolean;
  classNames?: DatePickerClassNames;
  onNavigate: (anchor: string) => void;
  onSelect: (date: string) => void;
};

export function PersianBookingCalendar({
  anchor, today, selectedDate, slots, isLoading, isError, classNames, onNavigate, onSelect,
}: Props) {
  const { t } = useLocale();
  const grid = getPersianMonthGrid(anchor);
  const canGoBack = grid.previous >= today;
  const days = grid.dates.map((iso) => {
    const daySlots = slots?.[iso] ?? [];
    const away = daySlots.length > 0 && daySlots.every((slot) => slot.away);
    const oooInfo = daySlots.find((slot) => slot.away);
    const hasAvailableSlot = daySlots.some((slot) => !slot.away || slot.toUser || slot.showNotePublicly);
    return {
      iso,
      away,
      emoji: oooInfo?.emoji,
      disabled: Boolean(isLoading || isError || iso < today || !hasAvailableSlot),
    };
  });

  return (
    <div lang="fa" dir="rtl" data-testid="persian-booking-calendar" className={classNames?.datePickerContainer}>
      <div className="mb-1 flex items-center justify-between gap-2">
        <time data-testid="selected-month-label" dateTime={grid.dates[0]}
          className={cn("text-emphasis text-base font-semibold", classNames?.datePickerTitle)}>
          {formatPersianMonth(anchor)}
        </time>
        <div className="flex items-center">
          <Button type="button" color="minimal" variant="icon" StartIcon="chevron-right"
            className={classNames?.datePickerToggle} data-testid="decrementMonth"
            aria-label={t("view_previous_month")} disabled={!canGoBack}
            onClick={() => onNavigate(grid.previous)} />
          <Button type="button" color="minimal" variant="icon" StartIcon="chevron-left"
            className={classNames?.datePickerToggle} data-testid="incrementMonth"
            aria-label={t("view_next_month")} onClick={() => onNavigate(grid.next)} />
        </div>
      </div>
      <div className="border-subtle mb-2 grid grid-cols-7 gap-1 border-b border-t text-center md:border-0">
        {weekdayNames("fa-IR", 6, "short").map((label, index) => (
          <span key={index} className={cn("text-emphasis my-4 text-xs font-medium", classNames?.datePickerDays)}>{label}</span>
        ))}
      </div>
      <div aria-busy={Boolean(isLoading)} className="relative grid grid-cols-7 gap-1 text-center">
        {Array.from({ length: grid.padding }, (_, index) => <span aria-hidden key={index} />)}
        {days.map(({ iso, disabled, away, emoji }) => (
          <div key={iso} className="relative w-full pt-[100%]">
            <Day
              date={dayjs(iso)}
              isCurrentDay={iso === today}
              showGregorianDay={false}
              aria-current={iso === today ? "date" : undefined}
              active={iso === selectedDate}
              disabled={disabled}
              away={away}
              emoji={emoji}
              aria-pressed={iso === selectedDate}
              data-date={iso}
              customClassName={{ dayContainer: classNames?.datePickerDate, dayActive: classNames?.datePickerDatesActive }}
              onClick={() => onSelect(iso)}
            />
          </div>
        ))}
      </div>
      {isError ? (
        <p role="alert" className="text-subtle mt-3 text-xs">{t("slots_load_fail")}</p>
      ) : isLoading ? (
        <p role="status" className="text-subtle mt-3 text-xs">{t("loading")}</p>
      ) : days.every((day) => day.disabled) ? (
        <p role="status" className="text-subtle mt-3 text-xs">{t("no_available_slots")}</p>
      ) : null}
    </div>
  );
}
