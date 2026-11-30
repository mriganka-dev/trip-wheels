"use client";

import React, { use, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Container } from "@/components/layout/container";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/ui/error-state";
import { getBookingById } from "@/lib/api/bookings";
import { queryKeys } from "@/lib/query-keys";
import { BOOKING_STATUS_CONFIG, type BookingStatus } from "@/lib/constants";
import { formatDateTime } from "@/lib/format";
import { getPushStatus, subscribeToPush, type PushStatus } from "@/lib/push";
import type { Booking } from "@/types/booking";
import { ArrowLeft, Clock } from "lucide-react";

import {
  BookingStatusTracker,
  WhatHappensNextCard,
} from "@/components/booking/booking-status-tracker";
import { ResponseCountdown } from "@/components/booking/response-countdown";
import { BackupVehiclesList } from "@/components/booking/backup-vehicles-list";
import { OwnerContact } from "@/components/booking/owner-contact";
import { PickupDetails } from "@/components/booking/pickup-details";
import { VehicleDetailsCard } from "@/components/booking/vehicle-details-card";
import { PickupChecklist } from "@/components/booking/pickup-checklist";
import { WhatToCarry } from "@/components/booking/what-to-carry";
import { BookingSummaryCard } from "@/components/booking/booking-summary-card";
import { BookingHistoryCard } from "@/components/booking/booking-history-card";
import { BookingBanners } from "@/components/booking/booking-banners";

import { CancelBookingDialog } from "@/components/booking/cancel-booking-dialog";
import { DateChangeDialog } from "@/components/booking/date-change-dialog";
import { PickupConfirmDialog } from "@/components/booking/pickup-confirm-dialog";
import { CompleteTripDialog } from "@/components/booking/complete-trip-dialog";

const TERMINAL_STATUSES: BookingStatus[] = [
  "rejected",
  "expired",
  "cancelled_by_customer",
  "cancelled_by_publisher",
  "vehicle_unavailable",
  "handover_declined",
  "no_show",
  "completed",
];

interface BookingPageProps {
  params: Promise<{ id: string }>;
}

export default function BookingDetailPage({ params }: BookingPageProps) {
  const { id } = use(params);
  const router = useRouter();
  const queryClient = useQueryClient();

  const [isCancelOpen, setIsCancelOpen] = useState(false);
  const [isDateChangeOpen, setIsDateChangeOpen] = useState(false);
  const [isPickupConfirmOpen, setIsPickupConfirmOpen] = useState(false);
  const [isCompleteOpen, setIsCompleteOpen] = useState(false);
  const [pushStatus, setPushStatus] = useState<PushStatus>("off");
  const [isSubscribingPush, setIsSubscribingPush] = useState(false);

  React.useEffect(() => {
    getPushStatus().then((s) => setPushStatus(s));
  }, []);

  const handleEnablePush = async () => {
    setIsSubscribingPush(true);
    await subscribeToPush();
    const s = await getPushStatus();
    setPushStatus(s);
    setIsSubscribingPush(false);
  };

  const {
    data: booking,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: queryKeys.bookings.detail(id),
    queryFn: () => getBookingById(id),
    refetchInterval: (query) => {
      const current = query.state.data;
      if (!current) return false;
      const isTerminal = TERMINAL_STATUSES.includes(current.status);
      return isTerminal ? false : 30000;
    },
    refetchOnWindowFocus: true,
  });

  const handleBookingUpdated = (updated: Booking) => {
    queryClient.setQueryData(queryKeys.bookings.detail(id), updated);
    queryClient.invalidateQueries({ queryKey: queryKeys.bookings.mine() });
  };

  if (isLoading) {
    return (
      <div className="py-8 sm:py-12">
        <Container size="default">
          <div className="space-y-6">
            <Skeleton className="h-6 w-32 rounded-[12px]" />
            <Skeleton className="h-28 w-full rounded-[24px]" />
            <Skeleton className="h-32 w-full rounded-[24px]" />
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-6">
                <Skeleton className="h-48 w-full rounded-[24px]" />
                <Skeleton className="h-48 w-full rounded-[24px]" />
              </div>
              <div className="space-y-6">
                <Skeleton className="h-64 w-full rounded-[24px]" />
              </div>
            </div>
          </div>
        </Container>
      </div>
    );
  }

  if (isError || !booking) {
    return (
      <div className="py-12">
        <Container size="default">
          <ErrorState
            title="Unable to load booking"
            message={error instanceof Error ? error.message : "The requested booking could not be found."}
            onRetry={() => {
              router.push("/bookings");
            }}
          />
        </Container>
      </div>
    );
  }

  const { status, vehicle, assignedVehicle, vehicleConfirmation } = booking;
  const statusMeta = BOOKING_STATUS_CONFIG[status] || {
    label: status,
    tone: "neutral" as const,
  };

  const isConfirmedOrLater = [
    "confirmed",
    "ongoing",
    "completed",
    "handover_declined",
    "no_show",
  ].includes(status);

  const isVehicleMissed =
    Boolean(vehicleConfirmation?.missedAt) &&
    !Boolean(vehicleConfirmation?.confirmedAt);

  const shouldShowBackups =
    status === "vehicle_unavailable" ||
    status === "requested" ||
    status === "rejected" ||
    status === "expired" ||
    status === "cancelled_by_publisher" ||
    (status === "confirmed" && isVehicleMissed);

  // Pending modification request
  const pendingModRequest = booking.modificationRequests?.find(
    (m) => m.status === "pending"
  );
  const latestDecidedModRequest = booking.modificationRequests
    ?.filter((m) => m.status !== "pending")
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0];

  const activeVehicle = assignedVehicle || vehicle;
  const primaryPhoto =
    activeVehicle.images?.find((img) => img.isPrimary)?.url ||
    activeVehicle.images?.[0]?.url;

  return (
    <div className="py-6 sm:py-10">
      <Container size="default">
        {/* Navigation Breadcrumb */}
        <div className="mb-4">
          <Link
            href="/bookings"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-(--brand) hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to My Bookings
          </Link>
        </div>

        {/* Page Header Card */}
        <header className="rounded-[24px] bg-(--surface) p-6 sm:p-8 border-0 shadow-none mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
            <div className="flex items-start sm:items-center gap-4 sm:gap-6">
              <div className="relative h-20 w-28 sm:h-24 sm:w-36 shrink-0 overflow-hidden rounded-[16px] bg-(--surface-dark)">
                {primaryPhoto ? (
                  <Image
                    src={primaryPhoto}
                    alt={`${activeVehicle.brand} ${activeVehicle.model}`}
                    fill
                    unoptimized
                    className="object-cover"
                    sizes="(max-width: 768px) 112px, 144px"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-xs text-(--ink-soft)">
                    No photo
                  </div>
                )}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold uppercase tracking-wider text-(--ink-soft)">
                    Booking {booking.bookingCode}
                  </span>
                  {vehicle?.destination?.name && (
                    <>
                      <span className="text-(--ink-soft) text-xs">•</span>
                      <span className="text-xs font-medium text-(--ink-soft)">
                        {vehicle.destination.name}
                      </span>
                    </>
                  )}
                </div>
                <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-(--ink) tracking-tight">
                  {activeVehicle.brand} {activeVehicle.model} ({activeVehicle.year})
                </h1>
              </div>
            </div>

            <div className="self-start sm:self-center shrink-0">
              <Badge tone={statusMeta.tone}>
                {statusMeta.label}
              </Badge>
            </div>
          </div>
        </header>

        {/* Progress Tracker Card */}
        <div className="mb-6">
          <BookingStatusTracker booking={booking} />
        </div>

        {/* What Happens Next Card */}
        <div className="mb-6">
          <WhatHappensNextCard booking={booking} />
        </div>

        {/* Banners */}
        <div className="mb-6">
          <BookingBanners booking={booking} />
        </div>

        {/* Date modification request notice */}
        {pendingModRequest && (
          <div className="mb-6 rounded-[20px] bg-(--surface) p-5 text-xs text-(--ink)">
            <div className="flex items-start gap-3">
              <Clock className="h-5 w-5 shrink-0 text-(--brand) mt-0.5" />
              <div>
                <p className="font-bold text-sm text-(--ink)">
                  Date Change Request Pending
                </p>
                <p className="mt-1 text-(--ink-soft) leading-relaxed">
                  You requested new trip dates from {formatDateTime(pendingModRequest.newStartAt)} to {formatDateTime(pendingModRequest.newEndAt)}. Waiting for the owner to review and respond.
                </p>
              </div>
            </div>
          </div>
        )}

        {latestDecidedModRequest && !pendingModRequest && (
          <div className="mb-6 rounded-[20px] bg-(--surface) p-4 text-xs text-(--ink-soft)">
            <strong className="font-bold text-(--ink)">
              Recent Date Request ({latestDecidedModRequest.status}):
            </strong>{" "}
            {latestDecidedModRequest.status === "accepted"
              ? "Your request to modify booking dates was approved by the owner."
              : "Your request to modify booking dates was declined by the owner."}
          </div>
        )}

        {/* Main 2-column layout */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:gap-8">
          {/* Main content column (2 cols) */}
          <div className="space-y-6 lg:col-span-2">
            {/* If vehicle_unavailable, show other options first as requested */}
            {status === "vehicle_unavailable" && (
              <BackupVehiclesList
                bookingId={booking._id}
                startAt={booking.startAt}
                endAt={booking.endAt}
              />
            )}

            {/* Response Countdown for requested status */}
            {status === "requested" && booking.responseDeadlineAt && (
              <ResponseCountdown deadline={booking.responseDeadlineAt} />
            )}

            {/* Push notification prompt for requested bookings */}
            {status === "requested" && pushStatus === "off" && (
              <div className="rounded-[24px] bg-(--surface) p-6 sm:p-8 border-0 shadow-none flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h3 className="text-base font-bold text-(--ink)">
                    Get notified when the owner replies
                  </h3>
                  <p className="mt-1 text-xs text-(--ink-soft)">
                    We will tell you when the owner accepts, and about changes to your trip.
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="primary"
                  onClick={handleEnablePush}
                  isLoading={isSubscribingPush}
                  className="shrink-0 self-start sm:self-center"
                >
                  Turn on notifications
                </Button>
              </div>
            )}

            {/* Owner Contact (when phone is provided) */}
            {booking.publisher?.phone && (
              <OwnerContact
                ownerName={booking.publisher.fullName}
                phone={booking.publisher.phone}
              />
            )}

            {/* Pickup Details (confirmed and later) */}
            {isConfirmedOrLater && booking.pickup && (
              <PickupDetails pickup={booking.pickup} />
            )}

            {/* Vehicle Details Card (confirmed and later) */}
            {isConfirmedOrLater && (
              <VehicleDetailsCard
                vehicle={vehicle}
                assignedVehicle={assignedVehicle}
                confirmation={vehicleConfirmation}
              />
            )}

            {/* Pickup Checklist (when vehicle confirmed and status is confirmed) */}
            {status === "confirmed" && vehicleConfirmation?.confirmedAt && (
              <PickupChecklist bookingId={booking._id} />
            )}

            {/* What to Carry (confirmed or ongoing) */}
            {(status === "confirmed" || status === "ongoing") && (
              <WhatToCarry />
            )}

            {/* Other Options / Backups (when not already shown above for vehicle_unavailable) */}
            {shouldShowBackups && status !== "vehicle_unavailable" && (
              <BackupVehiclesList
                bookingId={booking._id}
                startAt={booking.startAt}
                endAt={booking.endAt}
              />
            )}

            {/* Booking Summary */}
            <BookingSummaryCard booking={booking} />

            {/* History */}
            <BookingHistoryCard history={booking.statusHistory} />
          </div>

          {/* Sidebar / Action Panel (1 col) */}
          <div className="space-y-6">
            <div className="rounded-[24px] bg-(--surface) p-6 sm:p-8 border-0 shadow-none sticky top-24">
              <h3 className="text-lg font-bold text-(--ink)">
                Booking Actions
              </h3>
              <p className="mt-1 text-xs text-(--ink-soft)">
                Available actions based on your current booking status.
              </p>

              <div className="mt-5 space-y-3">
                {/* Pickup Action (confirmed) */}
                {status === "confirmed" && (
                  <Button
                    variant="primary"
                    size="md"
                    className="w-full"
                    onClick={() => setIsPickupConfirmOpen(true)}
                  >
                    I have picked up the vehicle
                  </Button>
                )}

                {/* Complete Action (ongoing) */}
                {status === "ongoing" && (
                  <Button
                    variant="primary"
                    size="md"
                    className="w-full"
                    onClick={() => setIsCompleteOpen(true)}
                  >
                    Complete trip
                  </Button>
                )}

                {/* Review Link (completed) */}
                {status === "completed" && (
                  <Link href={`/bookings/${booking._id}/review`} className="block">
                    <Button variant="primary" size="md" className="w-full">
                      Leave a review
                    </Button>
                  </Link>
                )}

                {/* Date Change Request (confirmed, before pickup) */}
                {status === "confirmed" && (
                  <Button
                    variant="secondary"
                    size="md"
                    className="w-full"
                    onClick={() => setIsDateChangeOpen(true)}
                  >
                    Request a date change
                  </Button>
                )}

                {/* Cancel Booking (requested or confirmed, before pickup) */}
                {(status === "requested" || status === "confirmed") && (
                  <Button
                    variant="quiet"
                    size="md"
                    className="w-full text-red-600 hover:bg-red-50 hover:text-red-700"
                    onClick={() => setIsCancelOpen(true)}
                  >
                    Cancel booking
                  </Button>
                )}

                {/* Report an Issue (Plan 7) */}
                <div className="pt-3 border-t border-(--line)">
                  <Link href={`/bookings/${booking._id}/issue`} className="block">
                    <Button
                      variant="quiet"
                      size="sm"
                      className="w-full text-xs text-(--ink-soft) hover:text-(--ink)"
                    >
                      Report an issue
                    </Button>
                  </Link>
                </div>
              </div>

              {/* Offline payment reminder */}
              <div className="mt-5 rounded-[16px] bg-white p-4 text-xs text-(--ink-soft) shadow-2xs">
                <span className="font-bold text-(--ink) block mb-1">
                  Payment reminder:
                </span>
                Pay directly to the owner at vehicle handover via cash or UPI.
              </div>
            </div>
          </div>
        </div>

        {/* Dialogs */}
        <CancelBookingDialog
          booking={booking}
          isOpen={isCancelOpen}
          onClose={() => setIsCancelOpen(false)}
          onSuccess={handleBookingUpdated}
        />

        <DateChangeDialog
          booking={booking}
          isOpen={isDateChangeOpen}
          onClose={() => setIsDateChangeOpen(false)}
          onSuccess={handleBookingUpdated}
        />

        <PickupConfirmDialog
          booking={booking}
          isOpen={isPickupConfirmOpen}
          onClose={() => setIsPickupConfirmOpen(false)}
          onSuccess={handleBookingUpdated}
        />

        <CompleteTripDialog
          booking={booking}
          isOpen={isCompleteOpen}
          onClose={() => setIsCompleteOpen(false)}
          onSuccess={handleBookingUpdated}
        />
      </Container>
    </div>
  );
}
