"use client";

import * as React from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, ShieldAlert } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { useToast } from "@/components/ui/toast";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Textarea } from "@/components/ui/textarea";
import {
  DetailCard,
  DetailRow,
  ErrorState,
  LoadingCard,
  PhoneLink,
} from "@/components/common/detail-helpers";
import { MapView } from "@/components/common/map-view";
import { StatusBadge } from "@/components/common/status-badge";
import { StickyActionBar } from "@/components/common/sticky-action-bar";
import { usePageTitle } from "@/hooks/use-page-title";
import { getBookingById, overrideBookingStatus } from "@/lib/api/bookings";
import { BOOKING_STATUS_META } from "@/lib/constants";
import { formatCurrency, formatDateTime } from "@/lib/format";
import { queryKeys } from "@/lib/query-keys";

const TERMINAL_STATUSES = new Set([
  "rejected",
  "expired",
  "cancelled_by_customer",
  "cancelled_by_publisher",
  "vehicle_unavailable",
  "handover_declined",
  "no_show",
  "completed",
]);

export function BookingDetailClient({ bookingId }: { bookingId: string }) {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const [overrideOpen, setOverrideOpen] = React.useState(false);
  const [nextStatus, setNextStatus] = React.useState("");
  const [overrideNote, setOverrideNote] = React.useState("");
  const [overrideError, setOverrideError] = React.useState<string | null>(null);

  const detailQuery = useQuery({
    queryKey: queryKeys.bookings.detail(bookingId),
    queryFn: () => getBookingById(bookingId),
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      return status && TERMINAL_STATUSES.has(status) ? false : 60_000;
    },
  });

  const booking = detailQuery.data;
  usePageTitle(
    booking ? `Booking details: ${booking.bookingCode}` : "Booking details"
  );

  const overrideMutation = useMutation({
    mutationFn: (payload: { status: string; note: string }) =>
      overrideBookingStatus(bookingId, payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: queryKeys.bookings.detail(bookingId),
      });
      await queryClient.invalidateQueries({ queryKey: queryKeys.bookings.all });
      setOverrideOpen(false);
      setOverrideNote("");
      showToast("Booking status updated.", "brand");
    },
    onError: (err: unknown) => {
      setOverrideError(
        err instanceof Error ? err.message : "Failed to override booking status."
      );
    },
  });

  if (detailQuery.isLoading) {
    return (
      <div className="space-y-4">
        <LoadingCard rows={4} />
        <LoadingCard rows={6} />
      </div>
    );
  }

  if (detailQuery.isError || !booking) {
    return (
      <ErrorState
        message="Unable to load booking details."
        onRetry={() => void detailQuery.refetch()}
      />
    );
  }

  const coords = booking.pickup?.location?.coordinates;
  const hasCoords =
    Array.isArray(coords) &&
    coords.length === 2 &&
    typeof coords[0] === "number" &&
    typeof coords[1] === "number";

  const statusLabel =
    BOOKING_STATUS_META[booking.status]?.label || booking.status;

  const handleOpenOverride = () => {
    setNextStatus(booking.status);
    setOverrideNote("");
    setOverrideError(null);
    setOverrideOpen(true);
  };

  const handleConfirmOverride = () => {
    const trimmed = overrideNote.trim();
    if (trimmed.length < 10) {
      setOverrideError(
        "Please enter an audit note of at least 10 characters."
      );
      return;
    }
    setOverrideError(null);
    overrideMutation.mutate({ status: nextStatus, note: trimmed });
  };

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <Link
          href="/bookings"
          className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" />
          Back to bookings
        </Link>
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-2xl font-bold tracking-tight font-mono">
            {booking.bookingCode}
          </h1>
          <StatusBadge domain="booking" status={booking.status} />
        </div>
        <p className="text-xs text-muted-foreground">
          Current status: {statusLabel}. Created{" "}
          {formatDateTime(booking.createdAt)}.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
        <DetailCard title="Summary">
          <DetailRow label="Pickup" value={formatDateTime(booking.startAt)} />
          <DetailRow label="Return" value={formatDateTime(booking.endAt)} />
          <DetailRow
            label="Duration"
            value={`${booking.durationHours} hours`}
          />
          {booking.pricingSnapshot && (
            <DetailRow
              label="Informational estimate"
              value={formatCurrency(booking.pricingSnapshot.estimatedTotal)}
            />
          )}
          <p className="text-xs text-muted-foreground pt-3">
            No money is handled on the platform.
          </p>
        </DetailCard>

        <DetailCard title="People">
          <DetailRow
            label="Customer"
            value={
              booking.customer ? (
                <Link
                  href={`/users/${booking.customer._id}`}
                  className="text-primary hover:underline font-medium"
                >
                  {booking.customer.fullName}
                </Link>
              ) : (
                "Unknown"
              )
            }
          />
          <DetailRow
            label="Customer phone"
            value={<PhoneLink phone={booking.customer?.phone} />}
          />
          {booking.customer?.reliability?.score !== undefined && (
            <DetailRow
              label="Customer reliability"
              value={booking.customer.reliability.score}
            />
          )}
          <DetailRow
            label="Owner"
            value={
              booking.publisher ? (
                <Link
                  href={`/users/${booking.publisher._id}`}
                  className="text-primary hover:underline font-medium"
                >
                  {booking.publisher.fullName}
                </Link>
              ) : (
                "Unknown"
              )
            }
          />
          <DetailRow
            label="Owner phone"
            value={<PhoneLink phone={booking.publisher?.phone} />}
          />
          {booking.publisher?.reliability?.score !== undefined && (
            <DetailRow
              label="Owner reliability"
              value={booking.publisher.reliability.score}
            />
          )}
        </DetailCard>

        <DetailCard title="Vehicle">
          <DetailRow
            label="Booked vehicle"
            value={
              booking.vehicle ? (
                <Link
                  href={`/vehicles/${booking.vehicle._id}`}
                  className="text-primary hover:underline font-medium"
                >
                  {booking.vehicle.brand} {booking.vehicle.model}
                </Link>
              ) : (
                "Not set"
              )
            }
          />
          {booking.assignedVehicle && (
            <DetailRow
              label="Assigned vehicle"
              value={`${booking.assignedVehicle.brand} ${booking.assignedVehicle.model}`}
            />
          )}
          <DetailRow
            label="Registration"
            value={
              <span className="font-mono">
                {booking.assignedVehicle?.registrationNumber ||
                  booking.vehicle?.registrationNumber ||
                  "Not provided"}
              </span>
            }
          />
        </DetailCard>

        <DetailCard title="Pickup">
          <DetailRow
            label="Mode"
            value={booking.pickup?.mode || "Not set"}
          />
          <DetailRow
            label="Address"
            value={booking.pickup?.address || "Not provided"}
          />
          {booking.pickup?.landmark && (
            <DetailRow label="Landmark" value={booking.pickup.landmark} />
          )}
          {booking.pickup?.finalizedAt && (
            <DetailRow
              label="Finalized at"
              value={formatDateTime(booking.pickup.finalizedAt)}
            />
          )}
          {hasCoords && coords && (
            <div className="pt-3">
              <MapView
                latitude={coords[1]}
                longitude={coords[0]}
                label={booking.bookingCode}
              />
            </div>
          )}
        </DetailCard>

        <DetailCard title="Vehicle confirmation">
          <DetailRow
            label="Due at"
            value={
              booking.vehicleConfirmation?.dueAt
                ? formatDateTime(booking.vehicleConfirmation.dueAt)
                : "Not set"
            }
          />
          <DetailRow
            label="Confirmed at"
            value={
              booking.vehicleConfirmation?.confirmedAt
                ? formatDateTime(booking.vehicleConfirmation.confirmedAt)
                : "Not confirmed"
            }
          />
          <DetailRow
            label="Registration confirmed"
            value={
              <span className="font-mono">
                {booking.vehicleConfirmation?.registrationNumber ||
                  "Not provided"}
              </span>
            }
          />
          <DetailRow
            label="Chassis confirmed"
            value={
              <span className="font-mono">
                {booking.vehicleConfirmation?.chassisNumber || "Not provided"}
              </span>
            }
          />
          {booking.vehicleConfirmation?.missedAt && (
            <DetailRow
              label="Missed at"
              value={formatDateTime(booking.vehicleConfirmation.missedAt)}
            />
          )}
        </DetailCard>

        <DetailCard title="Handover">
          <DetailRow
            label="Customer ID checked"
            value={booking.handover?.customerIdVerified ? "Yes" : "No"}
          />
          <DetailRow
            label="License checked"
            value={booking.handover?.licenseVerified ? "Yes" : "No"}
          />
          {booking.handover?.verifiedAt && (
            <DetailRow
              label="Verified at"
              value={formatDateTime(booking.handover.verifiedAt)}
            />
          )}
          {booking.handover?.pickedUpAt && (
            <DetailRow
              label="Picked up at"
              value={formatDateTime(booking.handover.pickedUpAt)}
            />
          )}
          {booking.handover?.declined?.at && (
            <DetailRow
              label="Declined reason"
              value={
                booking.handover.declined.reason ||
                booking.handover.declined.note ||
                "Declined"
              }
            />
          )}
        </DetailCard>

        {(booking.unavailability?.reportedAt ||
          booking.cancellation?.at) && (
          <DetailCard title="Unavailability & cancellation">
            {booking.unavailability?.reportedAt && (
              <>
                <DetailRow
                  label="Unavailability reason"
                  value={booking.unavailability.reason || "Not specified"}
                />
                {booking.unavailability.hoursBeforePickup !== undefined &&
                  booking.unavailability.hoursBeforePickup !== null && (
                    <DetailRow
                      label="Hours before pickup"
                      value={booking.unavailability.hoursBeforePickup}
                    />
                  )}
                <DetailRow
                  label="Disclosure timing"
                  value={
                    booking.unavailability.lateDisclosure
                      ? "Late disclosure"
                      : "On time"
                  }
                />
              </>
            )}
            {booking.cancellation?.at && (
              <>
                <DetailRow
                  label="Cancelled at"
                  value={formatDateTime(booking.cancellation.at)}
                />
                <DetailRow
                  label="Cancellation reason"
                  value={booking.cancellation.reason || "Not provided"}
                />
              </>
            )}
          </DetailCard>
        )}

        <DetailCard title="Date change requests">
          {!booking.modificationRequests ||
          booking.modificationRequests.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              No date change requests.
            </p>
          ) : (
            <div className="divide-y divide-border">
              {booking.modificationRequests.map((req) => (
                <div key={req._id} className="py-2 text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-medium capitalize">{req.status}</span>
                    <span className="text-muted-foreground">
                      {formatDateTime(req.createdAt)}
                    </span>
                  </div>
                  <p className="text-muted-foreground">
                    Requested: {formatDateTime(req.newStartAt)} to{" "}
                    {formatDateTime(req.newEndAt)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </DetailCard>

        <DetailCard title="Issues & history" className="lg:col-span-2">
          {booking.hasOpenIssue && (
            <div className="mb-3">
              <Link
                href="/issues"
                className="text-xs font-medium text-primary hover:underline"
              >
                View open issues
              </Link>
            </div>
          )}

          {!booking.statusHistory || booking.statusHistory.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              No status history recorded.
            </p>
          ) : (
            <div className="divide-y divide-border">
              {booking.statusHistory.map((item, idx) => (
                <div
                  key={`hist-${idx}`}
                  className="py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs"
                >
                  <div className="flex items-center gap-2">
                    <StatusBadge domain="booking" status={item.status} />
                    {item.note && (
                      <span className="text-muted-foreground">{item.note}</span>
                    )}
                  </div>
                  <span className="text-muted-foreground">
                    {formatDateTime(item.at)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </DetailCard>
      </div>

      <StickyActionBar
        summary={`Current status: ${statusLabel}`}
      >
        <Button
          type="button"
          variant="destructive"
          size="sm"
          onClick={handleOpenOverride}
          className="cursor-pointer"
        >
          Change status
        </Button>
      </StickyActionBar>

      <AlertDialog open={overrideOpen} onOpenChange={setOverrideOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Override booking status</AlertDialogTitle>
            <AlertDialogDescription>
              Use this only to fix a booking that is stuck or wrong. It changes
              what the customer and the owner see, and it is recorded in the
              audit log with your note.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="space-y-3 py-1">
            <div className="text-xs text-muted-foreground">
              Current status:{" "}
              <span className="font-medium text-foreground">{statusLabel}</span>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="override-status">New status</Label>
              <Select
                id="override-status"
                value={nextStatus}
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                  setNextStatus(e.target.value)
                }
                options={Object.entries(BOOKING_STATUS_META).map(
                  ([value, meta]) => ({
                    label: meta.label,
                    value,
                  })
                )}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="override-note">Audit note (required, min 10 chars)</Label>
              <Textarea
                id="override-note"
                rows={3}
                value={overrideNote}
                onChange={(e) => setOverrideNote(e.target.value)}
                placeholder="Explain why this status override is needed..."
              />
            </div>

            <div className="flex items-center gap-2 rounded-md border border-border bg-muted/50 px-3 py-2 text-xs text-muted-foreground">
              <ShieldAlert className="size-3.5 shrink-0" />
              <span>This action is recorded in the audit log.</span>
            </div>

            {overrideError && (
              <Alert variant="destructive" className="py-2">
                <AlertDescription className="text-xs">
                  {overrideError}
                </AlertDescription>
              </Alert>
            )}
          </div>

          <AlertDialogFooter>
            <AlertDialogCancel disabled={overrideMutation.isPending}>
              Cancel
            </AlertDialogCancel>
            <Button
              variant="destructive"
              isLoading={overrideMutation.isPending}
              onClick={handleConfirmOverride}
              className="cursor-pointer"
            >
              Confirm override
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
