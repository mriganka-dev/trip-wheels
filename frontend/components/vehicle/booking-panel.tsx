"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { parseISO, differenceInHours } from "date-fns";
import {
  formatCurrency,
  formatDurationHours,
  isPickupLeadTimeValid,
} from "@/lib/format";
import { checkVehicleAvailability } from "@/lib/api/vehicles";
import { queryKeys } from "@/lib/query-keys";
import { MIN_BOOKING_LEAD_HOURS } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { useAuth } from "@/hooks/use-auth";
import type { Vehicle } from "@/types/vehicle";
import clsx from "clsx";

export interface BookingPanelProps {
  vehicle: Vehicle;
  initialFrom?: string;
  initialTo?: string;
  className?: string;
}

export function BookingPanel({
  vehicle,
  initialFrom = "",
  initialTo = "",
  className,
}: BookingPanelProps) {
  const router = useRouter();
  const { isAuthenticated } = useAuth();

  const [from, setFrom] = useState(initialFrom);
  const [to, setTo] = useState(initialTo);
  const [bottomSheetOpen, setBottomSheetOpen] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  // Validate dates
  const hasBothDates = Boolean(from && to);
  let isValidRange = false;
  let durationHours = 0;

  if (hasBothDates) {
    try {
      const fromDate = parseISO(from);
      const toDate = parseISO(to);
      durationHours = differenceInHours(toDate, fromDate);
      isValidRange = toDate > fromDate && isPickupLeadTimeValid(from, MIN_BOOKING_LEAD_HOURS);
    } catch {
      isValidRange = false;
    }
  }

  // Live availability check
  const {
    data: availabilityData,
    isLoading: isCheckingAvailability,
  } = useQuery({
    queryKey: queryKeys.vehicles.availability(vehicle._id, from, to),
    queryFn: () => checkVehicleAvailability(vehicle._id, from, to),
    enabled: hasBothDates && isValidRange,
    staleTime: 15 * 1000,
  });

  // Calculate estimated cost
  let estimatedTotal = 0;
  if (isValidRange && durationHours > 0) {
    if (durationHours >= 24) {
      const days = Math.floor(durationHours / 24);
      const remHours = durationHours % 24;
      const hourlyRate = vehicle.pricing.perHour || Math.round(vehicle.pricing.perDay / 12);
      estimatedTotal = days * vehicle.pricing.perDay + remHours * hourlyRate;
    } else {
      const hourlyRate = vehicle.pricing.perHour || Math.round(vehicle.pricing.perDay / 12);
      estimatedTotal = durationHours * hourlyRate;
    }
  }

  const isAvailable = availabilityData ? availabilityData.isAvailable : true;
  const unavailableReason = availabilityData?.reason;

  const handleDateChange = (type: "from" | "to", val: string) => {
    setValidationError(null);
    if (type === "from") setFrom(val);
    if (type === "to") setTo(val);
  };

  const handleProceed = () => {
    setValidationError(null);

    if (!from || !to) {
      setValidationError("Please select both pickup and return dates.");
      return;
    }

    if (!isPickupLeadTimeValid(from, MIN_BOOKING_LEAD_HOURS)) {
      setValidationError(`Pickup must be at least ${MIN_BOOKING_LEAD_HOURS} hours from now.`);
      return;
    }

    const fromDate = parseISO(from);
    const toDate = parseISO(to);
    if (toDate <= fromDate) {
      setValidationError("Return date and time must be after pickup.");
      return;
    }

    const minHours = vehicle.minRentalHours || 6;
    if (durationHours < minHours) {
      setValidationError(`Minimum rental duration for this vehicle is ${minHours} hours.`);
      return;
    }

    const targetUrl = `/book/${vehicle._id}?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`;

    if (!isAuthenticated) {
      router.push(`/login?next=${encodeURIComponent(targetUrl)}`);
    } else {
      router.push(targetUrl);
    }
  };

  const formFields = (
    <div className="space-y-5">
      {/* Rate header */}
      <div className="flex items-baseline justify-between pb-4 border-b border-(--line)">
        <div>
          <span className="text-3xl font-extrabold text-(--ink)">
            {formatCurrency(vehicle.pricing.perDay)}
          </span>
          <span className="text-sm font-medium text-(--ink-soft)"> / day</span>
        </div>
        {vehicle.pricing.perHour && (
          <span className="text-sm font-medium text-(--ink-soft)">
            {formatCurrency(vehicle.pricing.perHour)} / hour
          </span>
        )}
      </div>

      {validationError && (
        <p className="text-xs font-semibold text-(--negative)">
          {validationError}
        </p>
      )}

      {!isAvailable && hasBothDates && (
        <div className="rounded-[16px] bg-(--surface) p-3.5 text-xs font-medium text-(--negative)">
          {unavailableReason || "This vehicle is not available for the selected dates. Please adjust your dates."}
        </div>
      )}

      {/* Date Pickers */}
      <div className="space-y-3">
        <div>
          <label
            htmlFor="booking-from"
            className="block text-xs font-bold uppercase tracking-wider text-(--ink) mb-1.5"
          >
            Pickup date & time
          </label>
          <div className="relative">
            <input
              id="booking-from"
              type="datetime-local"
              value={from}
              onChange={(e) => handleDateChange("from", e.target.value)}
              className="w-full h-12 px-4 rounded-[14px] bg-(--surface) border border-transparent font-medium text-sm text-(--ink) focus-visible:outline-2 focus-visible:outline-(--brand) cursor-pointer"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="booking-to"
            className="block text-xs font-bold uppercase tracking-wider text-(--ink) mb-1.5"
          >
            Return date & time
          </label>
          <div className="relative">
            <input
              id="booking-to"
              type="datetime-local"
              value={to}
              onChange={(e) => handleDateChange("to", e.target.value)}
              className="w-full h-12 px-4 rounded-[14px] bg-(--surface) border border-transparent font-medium text-sm text-(--ink) focus-visible:outline-2 focus-visible:outline-(--brand) cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Estimate breakdown */}
      {isValidRange && durationHours > 0 && (
        <div className="rounded-[16px] bg-(--surface) p-4 space-y-2 text-sm">
          <div className="flex justify-between text-(--ink-soft)">
            <span>Duration:</span>
            <span className="font-semibold text-(--ink)">
              {formatDurationHours(durationHours)}
            </span>
          </div>

          <div className="flex justify-between text-(--ink)">
            <span className="font-semibold">Estimated total:</span>
            <span className="font-extrabold text-lg text-(--ink)">
              {formatCurrency(estimatedTotal)}
            </span>
          </div>

          <p className="text-xs text-(--ink-soft) pt-2 border-t border-(--line)">
            Estimate only. You pay the owner at pickup.
          </p>
        </div>
      )}

      {vehicle.pricing.deposit ? (
        <p className="text-xs text-(--ink-soft)">
          Refundable deposit: {formatCurrency(vehicle.pricing.deposit)} (collected directly at pickup).
        </p>
      ) : null}

      {/* Submit button */}
      <div className="pt-2">
        <Button
          type="button"
          variant="primary"
          size="lg"
          withArrow
          className="w-full h-14 font-bold text-base"
          disabled={!isAvailable || isCheckingAvailability}
          onClick={handleProceed}
        >
          {isCheckingAvailability
            ? "Checking availability..."
            : !isAvailable
            ? "Unavailable for these dates"
            : !hasBothDates
            ? "Select travel dates"
            : "Request to book"}
        </Button>
      </div>

      <p className="text-xs text-center text-(--ink-soft)">
        No advance card payment required.
      </p>
    </div>
  );

  return (
    <>
      {/* Desktop Sticky White Panel */}
      <aside
        aria-label="Booking request panel"
        className={clsx(
          "hidden lg:block rounded-[24px] bg-white shadow-[var(--shadow-panel)] border border-black/5 p-6 sm:p-8 sticky top-28",
          className
        )}
      >
        {formFields}
      </aside>

      {/* Mobile Sticky Bottom Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-(--line) px-6 py-3.5 flex items-center justify-between shadow-[var(--shadow-panel)]">
        <div>
          <span className="text-2xl font-extrabold text-(--ink)">
            {formatCurrency(vehicle.pricing.perDay)}
          </span>
          <span className="text-xs text-(--ink-soft)"> / day</span>
          {isValidRange && estimatedTotal > 0 && (
            <div className="text-xs font-semibold text-(--ink-soft)">
              Est: {formatCurrency(estimatedTotal)}
            </div>
          )}
        </div>

        <Button
          variant="primary"
          size="md"
          withArrow
          onClick={() => setBottomSheetOpen(true)}
        >
          Request to book
        </Button>
      </div>

      {/* Mobile Bottom Sheet */}
      <BottomSheet
        isOpen={bottomSheetOpen}
        onClose={() => setBottomSheetOpen(false)}
        title="Request this vehicle"
      >
        <div className="pt-2 pb-6">{formFields}</div>
      </BottomSheet>
    </>
  );
}
