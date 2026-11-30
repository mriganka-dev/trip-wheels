import React from "react";
import type { Booking } from "@/types/booking";
import { formatCurrency, formatDateTime, formatDurationHours } from "@/lib/format";

interface BookingSummaryCardProps {
  booking: Booking;
}

export function BookingSummaryCard({ booking }: BookingSummaryCardProps) {
  const { startAt, endAt, durationHours, pricingSnapshot, vehicle, customerNote } = booking;
  const cancellationHours =
    vehicle?.cancellationPolicy?.freeCancellationHoursBeforePickup ||
    vehicle?.cancellationWindowHours ||
    vehicle?.freeCancellationHours ||
    24;

  return (
    <div className="rounded-[24px] bg-(--surface) p-6 sm:p-8 border-0 shadow-none">
      <span className="text-xs font-bold uppercase tracking-wider text-(--ink-soft)">
        Reservation Details
      </span>
      <h3 className="mt-1 text-xl font-bold text-(--ink)">
        Booking Summary
      </h3>

      <div className="mt-5 space-y-4">
        {/* Schedule */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-[16px] bg-white p-4 shadow-2xs">
            <span className="text-[11px] font-bold uppercase tracking-wider text-(--ink-soft)">
              Pickup Time
            </span>
            <p className="mt-1 font-bold text-sm text-(--ink)">
              {formatDateTime(startAt)}
            </p>
          </div>

          <div className="rounded-[16px] bg-white p-4 shadow-2xs">
            <span className="text-[11px] font-bold uppercase tracking-wider text-(--ink-soft)">
              Return Time
            </span>
            <p className="mt-1 font-bold text-sm text-(--ink)">
              {formatDateTime(endAt)}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-(--ink-soft) px-1">
          <span>Duration</span>
          <span className="font-bold text-(--ink)">
            {formatDurationHours(durationHours)}
          </span>
        </div>

        {/* Pricing breakdown */}
        <div className="rounded-[16px] bg-white p-4 sm:p-5 shadow-2xs space-y-3 text-xs">
          <div className="flex justify-between text-(--ink-soft)">
            <span>Daily Rate</span>
            <span className="font-semibold text-(--ink)">
              {formatCurrency(pricingSnapshot.perDay)} / day
            </span>
          </div>

          {pricingSnapshot.deposit !== undefined && pricingSnapshot.deposit > 0 && (
            <div className="flex justify-between text-(--ink-soft)">
              <span>Security Deposit (Refundable at return)</span>
              <span className="font-semibold text-(--ink)">
                {formatCurrency(pricingSnapshot.deposit)}
              </span>
            </div>
          )}

          <div className="border-t border-(--line) pt-3 flex items-baseline justify-between">
            <div>
              <span className="font-bold text-sm text-(--ink)">
                Estimated Total
              </span>
              <span className="block text-[11px] text-(--ink-soft)">
                (Pay directly to owner at pickup)
              </span>
            </div>
            <span className="font-mono text-lg font-bold text-(--brand)">
              {formatCurrency(pricingSnapshot.estimatedTotal)}
            </span>
          </div>
        </div>

        {/* Cancellation Policy */}
        <div className="rounded-[16px] bg-white p-4 shadow-2xs text-xs">
          <span className="font-bold uppercase tracking-wider text-(--ink-soft) text-[10px]">
            Cancellation Policy
          </span>
          <p className="mt-1 text-(--ink) font-medium">
            Free cancellation up to {cancellationHours} hours before pickup.
          </p>
        </div>

        {/* Customer Note */}
        {customerNote && (
          <div className="rounded-[16px] bg-white p-4 shadow-2xs text-xs">
            <span className="font-bold uppercase tracking-wider text-(--ink-soft) text-[10px]">
              Your Note to Owner
            </span>
            <p className="mt-1 text-(--ink) leading-relaxed italic">
              &quot;{customerNote}&quot;
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
