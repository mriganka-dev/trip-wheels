"use client";

import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";

export type DayState = "booked" | "requested" | "blocked" | "free";

export interface AvailabilityCalendarProps {
  selected?: Date;
  onSelect?: (date: Date | undefined) => void;
  dayStates?: Record<string, DayState>;
  className?: string;
}

function toKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

const stateIndicator: Record<DayState, { label: string; badgeClass: string }> = {
  booked: { label: "B", badgeClass: "bg-primary text-primary-foreground" },
  requested: { label: "R", badgeClass: "bg-warning text-warning-foreground" },
  blocked: { label: "X", badgeClass: "bg-destructive text-destructive-foreground" },
  free: { label: "", badgeClass: "" },
};

export function AvailabilityCalendar({
  selected,
  onSelect,
  dayStates = {},
  className,
}: AvailabilityCalendarProps) {
  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <Calendar
        mode="single"
        selected={selected}
        onSelect={onSelect}
        components={{
          DayButton: ({ day, modifiers, className: btnClass, ...props }) => {
            const state = dayStates[toKey(day.date)] ?? "free";
            const indicator = stateIndicator[state];
            return (
              <button
                {...props}
                type="button"
                className={cn(
                  "relative flex flex-col items-center justify-center w-full h-full rounded-md text-sm",
                  modifiers.selected && "bg-primary text-primary-foreground",
                  btnClass
                )}
              >
                <span>{day.date.getDate()}</span>
                {indicator.label && (
                  <span
                    className={cn(
                      "text-[9px] leading-none px-1 rounded-xs font-semibold",
                      indicator.badgeClass
                    )}
                    aria-label={state}
                  >
                    {indicator.label}
                  </span>
                )}
              </button>
            );
          },
        }}
      />

      <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span className="px-1 rounded-xs bg-primary text-primary-foreground font-semibold">B</span>
          Booked
        </span>
        <span className="flex items-center gap-1.5">
          <span className="px-1 rounded-xs bg-warning text-warning-foreground font-semibold">R</span>
          Requested
        </span>
        <span className="flex items-center gap-1.5">
          <span className="px-1 rounded-xs bg-destructive text-destructive-foreground font-semibold">X</span>
          Blocked
        </span>
      </div>
    </div>
  );
}
