import React from "react";
import Link from "next/link";
import type { Booking } from "@/types/booking";
import { AlertCircle, AlertTriangle, Clock, Info } from "lucide-react";

interface BookingBannersProps {
  booking: Booking;
}

export function BookingBanners({ booking }: BookingBannersProps) {
  const { status, vehicleConfirmation, isOverdue, hasOpenIssue } = booking;

  const isVehicleMissed =
    Boolean(vehicleConfirmation?.missedAt) &&
    !Boolean(vehicleConfirmation?.confirmedAt);

  return (
    <div className="space-y-4">
      {/* Missed vehicle confirmation banner */}
      {isVehicleMissed && status === "confirmed" && (
        <div className="rounded-[20px] bg-amber-50 p-5 text-amber-900 border border-amber-200">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 shrink-0 text-amber-700 mt-0.5" />
            <div>
              <p className="font-bold text-sm text-amber-900">
                Vehicle Confirmation Delayed
              </p>
              <p className="mt-1 text-xs leading-relaxed text-amber-800">
                The owner has not confirmed the exact vehicle yet. You can wait, look at other options, or cancel.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Vehicle unavailable banner */}
      {status === "vehicle_unavailable" && (
        <div className="rounded-[20px] bg-red-50 p-5 text-red-900 border border-red-200">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 shrink-0 text-red-700 mt-0.5" />
            <div>
              <p className="font-bold text-sm text-red-900">Vehicle Unavailable</p>
              <p className="mt-1 text-xs leading-relaxed text-red-800">
                The owner reported that this vehicle cannot be provided.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Overdue banner */}
      {isOverdue && status === "ongoing" && (
        <div className="rounded-[20px] bg-red-50 p-5 text-red-900 border border-red-200">
          <div className="flex items-start gap-3">
            <Clock className="h-5 w-5 shrink-0 text-red-700 mt-0.5" />
            <div>
              <p className="font-bold text-sm text-red-900">Return Overdue</p>
              <p className="mt-1 text-xs leading-relaxed text-red-800">
                The return time has passed. Please return the vehicle and mark the trip as completed.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Open issue banner */}
      {hasOpenIssue && (
        <div className="rounded-[20px] bg-(--brand-tint) p-5 text-(--brand)">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-center gap-3">
              <Info className="h-5 w-5 shrink-0 text-(--brand)" />
              <span className="text-sm font-semibold text-(--ink)">
                You have an open issue on this booking.
              </span>
            </div>
            <Link
              href={`/bookings/${booking._id}/issue`}
              className="text-xs font-bold text-(--brand) hover:underline self-start sm:self-auto"
            >
              View Issue
            </Link>
          </div>
        </div>
      )}

      {/* Handover declined banner */}
      {status === "handover_declined" && (
        <div className="rounded-[20px] bg-(--surface) p-5 text-(--ink)">
          <p className="font-bold text-sm text-(--ink)">Handover Declined</p>
          <p className="mt-1 text-xs text-(--ink-soft) leading-relaxed">
            Handover was declined by the owner because valid ID or driving license could not be verified.
          </p>
        </div>
      )}

      {/* No show banner */}
      {status === "no_show" && (
        <div className="rounded-[20px] bg-(--surface) p-5 text-(--ink)">
          <p className="font-bold text-sm text-(--ink)">Marked as No Show</p>
          <p className="mt-1 text-xs text-(--ink-soft) leading-relaxed">
            This booking was marked as a no-show because the pickup time passed without collection.
          </p>
        </div>
      )}
    </div>
  );
}
