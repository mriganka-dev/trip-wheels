"use client";

import React, { useState, useId, use, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { parseISO, differenceInHours } from "date-fns";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Field } from "@/components/ui/field";
import { ErrorState } from "@/components/ui/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { getVehicleDetail } from "@/lib/api/vehicles";
import { createBooking } from "@/lib/api/bookings";
import { ApiError } from "@/lib/api/client";
import { queryKeys } from "@/lib/query-keys";
import {
  formatCurrency,
  formatDateTime,
  formatDurationHours,
  isPickupLeadTimeValid,
} from "@/lib/format";
import { MIN_BOOKING_LEAD_HOURS } from "@/lib/constants";
import { ArrowLeft, Clock } from "lucide-react";
import type { Vehicle } from "@/types/vehicle";

interface BookPageProps {
  params: Promise<{ vehicleId: string }>;
}

function BookFormContent({ vehicleId }: { vehicleId: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const formId = useId();

  const fromParam = searchParams.get("from") || "";
  const toParam = searchParams.get("to") || "";

  const [customerNote, setCustomerNote] = useState("");
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isConflict, setIsConflict] = useState(false);
  const [isUnverified, setIsUnverified] = useState(false);
  const [idempotencyKey] = useState(
    () => `book-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
  );

  const {
    data: vehicle,
    isLoading: isLoadingVehicle,
    isError: isVehicleError,
  } = useQuery<Vehicle>({
    queryKey: queryKeys.vehicles.detail(vehicleId),
    queryFn: () => getVehicleDetail(vehicleId),
    staleTime: 5 * 60 * 1000,
  });

  const hasDates = Boolean(fromParam && toParam);
  let durationHours = 0;
  let estimatedTotal = 0;

  if (hasDates && vehicle) {
    try {
      const fromDate = parseISO(fromParam);
      const toDate = parseISO(toParam);
      durationHours = differenceInHours(toDate, fromDate);

      if (durationHours >= 24) {
        const days = Math.floor(durationHours / 24);
        const remHours = durationHours % 24;
        const hourlyRate =
          vehicle.pricing.perHour || Math.round(vehicle.pricing.perDay / 12);
        estimatedTotal = days * vehicle.pricing.perDay + remHours * hourlyRate;
      } else {
        const hourlyRate =
          vehicle.pricing.perHour || Math.round(vehicle.pricing.perDay / 12);
        estimatedTotal = durationHours * hourlyRate;
      }
    } catch {
      durationHours = 0;
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsConflict(false);
    setIsUnverified(false);

    if (!hasDates) {
      setErrorMessage(
        "Missing pickup or return dates. Please choose dates on the vehicle page."
      );
      return;
    }

    if (!isPickupLeadTimeValid(fromParam, MIN_BOOKING_LEAD_HOURS)) {
      setErrorMessage(
        `Pickup time must be at least ${MIN_BOOKING_LEAD_HOURS} hours from now.`
      );
      return;
    }

    if (!agreedToTerms) {
      setErrorMessage(
        "Please confirm you understand document requirements and direct pickup payment."
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const newBooking = await createBooking(
        {
          vehicleId,
          startAt: new Date(fromParam).toISOString(),
          endAt: new Date(toParam).toISOString(),
          customerNote: customerNote.trim() || undefined,
        },
        idempotencyKey
      );

      router.push(`/bookings/${newBooking._id}?requested=true`);
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.statusCode === 409) {
          setIsConflict(true);
          setErrorMessage(
            "These dates are no longer available for this vehicle. Another traveler may have just booked it."
          );
        } else if (
          err.statusCode === 403 &&
          err.message.toLowerCase().includes("email")
        ) {
          setIsUnverified(true);
          setErrorMessage(
            "Your email address must be verified before submitting booking requests."
          );
        } else if (
          err.statusCode === 400 &&
          err.message.toLowerCase().includes("active requests")
        ) {
          setErrorMessage(
            "You have reached the maximum allowed active requests. Please wait for your pending requests to be accepted or cancelled."
          );
        } else {
          setErrorMessage(
            err.message || "Failed to create booking request. Please try again."
          );
        }
      } else {
        setErrorMessage(
          "Network error. Your note has been preserved. Please try submitting again."
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoadingVehicle) {
    return (
      <div className="max-w-[640px] mx-auto space-y-6">
        <Skeleton className="h-8 w-48 rounded-full" />
        <Skeleton className="h-48 w-full rounded-[24px]" />
        <Skeleton className="h-64 w-full rounded-[24px]" />
      </div>
    );
  }

  if (isVehicleError || !vehicle) {
    return (
      <div className="max-w-[640px] mx-auto">
        <ErrorState
          title="Vehicle not found"
          message="The requested vehicle could not be loaded."
          onRetry={() => router.back()}
        />
      </div>
    );
  }

  const primaryImage =
    vehicle.images?.find((img) => img.isPrimary) || vehicle.images?.[0];

  const destinationSlug =
    typeof vehicle.destination === "object" ? vehicle.destination.slug : "";

  const responseWindow = vehicle.freeCancellationHours || 6;

  return (
    <div className="max-w-[640px] mx-auto">
      {/* Back button */}
      <div className="mb-6">
        <Link
          href={`/vehicles/${vehicle._id}?from=${encodeURIComponent(
            fromParam
          )}&to=${encodeURIComponent(toParam)}`}
          className="inline-flex items-center gap-2 text-xs font-semibold text-(--ink-soft) hover:text-(--ink) select-none"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to vehicle details</span>
        </Link>
      </div>

      <div className="mb-8">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-(--ink) tracking-tight">
          Review and request booking
        </h1>
        <p className="mt-2 text-sm text-(--ink-soft)">
          Verify your rental schedule. You pay the owner directly when you collect the vehicle.
        </p>
      </div>

      {/* Error banner */}
      {errorMessage && (
        <div
          role="alert"
          className="mb-6 rounded-[20px] bg-red-50 p-5 text-sm font-medium text-(--negative) space-y-2"
        >
          <p>{errorMessage}</p>
          {isConflict && (
            <div>
              <Link
                href={`/search?destination=${destinationSlug}&from=${encodeURIComponent(
                  fromParam
                )}&to=${encodeURIComponent(toParam)}`}
                className="underline font-semibold"
              >
                Find other vehicles available for these dates
              </Link>
            </div>
          )}
          {isUnverified && (
            <div>
              <Link href="/verify-email" className="underline font-semibold">
                Go to email verification
              </Link>
            </div>
          )}
        </div>
      )}

      {/* Short Summary: --surface card (radius 24 px) */}
      <div className="rounded-[24px] bg-(--surface) p-6 sm:p-8 mb-8 space-y-6">
        {/* Vehicle summary header */}
        <div className="flex items-start gap-4 pb-6 border-b border-(--line)">
          <div className="relative w-24 h-20 rounded-[16px] overflow-hidden bg-(--surface-dark) shrink-0">
            {primaryImage?.url ? (
              <Image
                src={primaryImage.url}
                alt={`${vehicle.brand} ${vehicle.model}`}
                fill
                unoptimized
                className="object-cover"
                sizes="96px"
              />
            ) : null}
          </div>

          <div className="min-w-0 flex-1">
            <h2 className="text-lg font-bold text-(--ink) truncate">
              {vehicle.brand} {vehicle.model}
            </h2>
            <p className="text-xs text-(--ink-soft) mt-0.5">
              Listed by {vehicle.publisher?.fullName || "Verified Owner"}
            </p>
            <div className="mt-2 flex items-center gap-2">
              <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-(--ink) capitalize">
                {vehicle.type}
              </span>
              <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-(--ink) capitalize">
                {vehicle.transmission}
              </span>
            </div>
          </div>
        </div>

        {/* Schedule */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm pb-6 border-b border-(--line)">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-(--ink-soft) block mb-1">
              Pickup
            </span>
            <span className="font-semibold text-(--ink) block">
              {hasDates ? formatDateTime(fromParam) : "Date missing"}
            </span>
          </div>

          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-(--ink-soft) block mb-1">
              Return
            </span>
            <span className="font-semibold text-(--ink) block">
              {hasDates ? formatDateTime(toParam) : "Date missing"}
            </span>
          </div>
        </div>

        {/* Duration and Estimated Total */}
        <div className="space-y-2 text-sm">
          <div className="flex justify-between text-(--ink-soft)">
            <span>Duration:</span>
            <span className="font-semibold text-(--ink)">
              {formatDurationHours(durationHours)}
            </span>
          </div>

          <div className="flex justify-between text-(--ink)">
            <span className="font-semibold">Estimated total:</span>
            <span className="text-2xl font-extrabold text-(--ink)">
              {formatCurrency(estimatedTotal)}
            </span>
          </div>

          <p className="text-xs text-(--ink-soft) pt-2 border-t border-(--line)">
            Estimate only. You pay the owner directly at pickup.
          </p>
        </div>
      </div>

      {/* Booking Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Customer note */}
        <Field
          label="Anything the owner should know (optional)"
          htmlFor={`${formId}-note`}
          hint={`${customerNote.length} / 300 characters`}
        >
          <Textarea
            id={`${formId}-note`}
            value={customerNote}
            onChange={(e) => setCustomerNote(e.target.value.slice(0, 300))}
            placeholder="For example: arriving by train at 10 am, need a second helmet, etc."
            rows={3}
            className="rounded-[16px] resize-none"
          />
        </Field>

        {/* Required Confirmation Checkbox */}
        <div className="p-4 rounded-[20px] bg-(--surface) flex items-start gap-3">
          <Checkbox
            id={`${formId}-agree`}
            checked={agreedToTerms}
            onChange={(e) => setAgreedToTerms(e.target.checked)}
            className="mt-0.5"
          />
          <label
            htmlFor={`${formId}-agree`}
            className="text-xs text-(--ink) font-medium leading-relaxed select-none cursor-pointer"
          >
            I understand that I pay the owner directly at pickup and that I must carry a valid government ID and driving license.
          </label>
        </div>

        {/* Explanation Note */}
        <div className="flex items-start gap-3 p-4 rounded-[20px] bg-(--surface) text-xs text-(--ink-soft) leading-relaxed">
          <Clock className="w-4 h-4 text-(--brand) shrink-0 mt-0.5" />
          <span>
            The owner has about {responseWindow} hours to accept. We will notify you. You will see other options if the owner cannot take it.
          </span>
        </div>

        {/* Submit Button with Arrow */}
        <div className="pt-2">
          <Button
            type="submit"
            variant="primary"
            size="lg"
            withArrow
            disabled={isSubmitting || !hasDates}
            className="w-full h-14 text-base font-bold"
          >
            {isSubmitting ? "Sending request..." : "Request to book"}
          </Button>
        </div>
      </form>
    </div>
  );
}

export default function BookVehiclePage({ params }: BookPageProps) {
  const { vehicleId } = use(params);

  return (
    <main className="py-10 md:py-16 min-h-screen">
      <Container size="narrow">
        <Suspense
          fallback={
            <div className="max-w-[640px] mx-auto space-y-6">
              <Skeleton className="h-8 w-48 rounded-full" />
              <Skeleton className="h-48 w-full rounded-[24px]" />
              <Skeleton className="h-64 w-full rounded-[24px]" />
            </div>
          }
        >
          <BookFormContent vehicleId={vehicleId} />
        </Suspense>
      </Container>
    </main>
  );
}
