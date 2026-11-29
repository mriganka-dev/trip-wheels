import React from "react";
import type { BookingStatusHistoryItem } from "@/types/booking";
import { BOOKING_STATUS_CONFIG } from "@/lib/constants";
import { formatDateTime } from "@/lib/format";

interface BookingHistoryCardProps {
  history: BookingStatusHistoryItem[];
}

export function BookingHistoryCard({ history }: BookingHistoryCardProps) {
  if (!history || history.length === 0) {
    return null;
  }

  // Display chronologically (readable list with times)
  const items = [...history].sort(
    (a, b) => new Date(a.at).getTime() - new Date(b.at).getTime()
  );

  return (
    <div className="rounded-[24px] bg-(--surface) p-6 sm:p-8 border-0 shadow-none">
      <span className="text-xs font-bold uppercase tracking-wider text-(--ink-soft)">
        Timeline
      </span>
      <h3 className="mt-1 text-xl font-bold text-(--ink)">
        Status History
      </h3>

      <ol className="mt-5 space-y-3" role="list">
        {items.map((item, index) => {
          const config = BOOKING_STATUS_CONFIG[item.status];
          const label = config ? config.label : item.status;

          return (
            <li
              key={`${item.status}-${item.at}-${index}`}
              className="relative flex items-start gap-3.5 rounded-[16px] bg-white p-3.5 shadow-2xs text-xs"
            >
              <div className="mt-1 h-2.5 w-2.5 rounded-full bg-(--brand) shrink-0" />
              <div className="flex-1">
                <div className="flex flex-wrap items-baseline justify-between gap-x-2">
                  <span className="font-bold text-(--ink)">{label}</span>
                  <span className="text-(--ink-soft) text-[11px] font-medium">
                    {formatDateTime(item.at)}
                  </span>
                </div>
                {item.note && (
                  <p className="mt-1 text-(--ink-soft) leading-relaxed">
                    {item.note}
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
