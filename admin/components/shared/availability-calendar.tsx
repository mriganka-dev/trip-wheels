"use client";

import { Calendar } from "@/components/ui/calendar";

export type DayAvailabilityState = "booked" | "requested" | "blocked" | "free";

export interface DayStateMap {
  [isoDate: string]: DayAvailabilityState;
}

interface AvailabilityCalendarProps {
  selectedDate: Date | undefined;
  onSelectDate: (date: Date | undefined) => void;
  dayStates?: DayStateMap;
}

export function AvailabilityCalendar({
  selectedDate,
  onSelectDate,
  dayStates = {},
}: AvailabilityCalendarProps) {
  const bookedDates: Date[] = [];
  const requestedDates: Date[] = [];
  const blockedDates: Date[] = [];

  for (const [iso, state] of Object.entries(dayStates)) {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) continue;
    if (state === "booked") bookedDates.push(d);
    if (state === "requested") requestedDates.push(d);
    if (state === "blocked") blockedDates.push(d);
  }

  return (
    <div className="space-y-3">
      <Calendar
        mode="single"
        selected={selectedDate}
        onSelect={onSelectDate}
        modifiers={{
          booked: bookedDates,
          requested: requestedDates,
          blocked: blockedDates,
        }}
        modifiersClassNames={{
          booked: "bg-primary/15 text-primary font-semibold underline",
          requested: "bg-amber-500/15 text-amber-700 dark:text-amber-400 font-semibold",
          blocked: "bg-destructive/15 text-destructive line-through",
        }}
        className="rounded-md border"
      />
      <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
        <span>Underlined: Booked</span>
        <span>Highlighted: Requested</span>
        <span>Strikethrough: Blocked</span>
        <span>Plain: Free</span>
      </div>
    </div>
  );
}
