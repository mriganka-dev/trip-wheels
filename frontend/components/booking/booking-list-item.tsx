import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { formatDateTime, formatTime, formatDate } from "@/lib/format";
import { BOOKING_STATUS_CONFIG } from "@/lib/constants";
import { Badge } from "@/components/ui/badge";
import type { Booking } from "@/types/booking";
import clsx from "clsx";

export interface BookingListItemProps {
  booking: Booking;
  className?: string;
}

function getNextActionText(booking: Booking): string {
  switch (booking.status) {
    case "requested":
      if (booking.responseDeadlineAt) {
        return `Owner has until ${formatTime(booking.responseDeadlineAt)} to reply`;
      }
      return "Waiting for owner response";
    case "confirmed":
      if (booking.vehicleConfirmation?.confirmedAt) {
        return `Vehicle confirmed. Pickup on ${formatDate(booking.startAt)}`;
      }
      return "Vehicle details will appear before pickup";
    case "ongoing":
      return `Trip ongoing. Return scheduled for ${formatDateTime(booking.endAt)}`;
    case "completed":
      return "Trip completed. Leave a review";
    case "rejected":
      return "Request was not accepted. Browse alternatives";
    case "expired":
      return "Request expired with no response. Browse other options";
    case "cancelled_by_customer":
      return "Cancelled by you";
    case "cancelled_by_publisher":
      return "Cancelled by the owner";
    case "vehicle_unavailable":
      return "Vehicle not available";
    case "handover_declined":
      return "Handover declined at pickup";
    case "no_show":
      return "Marked as no show";
    default:
      return "View booking details";
  }
}

export function BookingListItem({ booking, className }: BookingListItemProps) {
  const statusMeta = BOOKING_STATUS_CONFIG[booking.status] || {
    label: booking.status,
    tone: "neutral" as const,
  };

  const primaryImage =
    booking.vehicle?.images?.find((img) => img.isPrimary) ||
    booking.vehicle?.images?.[0];

  const vehicleName = booking.vehicle
    ? `${booking.vehicle.brand} ${booking.vehicle.model}`
    : "Vehicle";

  const nextStepLine = getNextActionText(booking);

  return (
    <article
      className={clsx(
        "rounded-[24px] bg-(--surface) p-5 sm:p-6 transition-colors hover:bg-(--surface-dark)/60 select-none",
        className
      )}
    >
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
        {/* Photo on left (radius 16 px) */}
        <div className="w-full sm:w-36 h-36 sm:h-24 rounded-[16px] bg-(--surface-dark) overflow-hidden relative shrink-0 flex items-center justify-center">
          {primaryImage?.url ? (
            <Image
              src={primaryImage.url}
              alt={vehicleName}
              fill
              unoptimized
              sizes="(max-width: 640px) 100vw, 144px"
              className="object-cover"
            />
          ) : (
            <span className="text-xs font-semibold text-(--ink-soft) p-2 text-center">
              {vehicleName}
            </span>
          )}
        </div>

        {/* Details in middle */}
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
            <span className="text-xs font-mono font-bold text-(--ink-soft)">
              {booking.bookingCode}
            </span>
            <Badge tone={statusMeta.tone}>
              {statusMeta.label}
            </Badge>
          </div>

          <h3 className="text-lg font-bold text-(--ink) tracking-tight">
            <Link
              href={`/bookings/${booking._id}`}
              className="hover:text-(--brand) transition-colors"
            >
              {vehicleName}
            </Link>
          </h3>

          <div className="mt-1 text-xs text-(--ink-soft) flex flex-wrap gap-x-3 gap-y-1">
            <span>
              {formatDateTime(booking.startAt)} to {formatDateTime(booking.endAt)}
            </span>
          </div>

          <div className="mt-2 text-xs font-semibold text-(--ink)">
            {nextStepLine}
          </div>
        </div>

        {/* View link with arrow */}
        <div className="w-full sm:w-auto shrink-0 pt-2 sm:pt-0 self-end sm:self-center">
          <Link
            href={`/bookings/${booking._id}`}
            className="inline-flex items-center justify-center gap-2 h-10 px-5 rounded-full bg-white text-xs font-bold text-(--ink) hover:bg-(--brand) hover:text-white transition-colors shadow-2xs select-none w-full sm:w-auto"
          >
            <span>View</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
