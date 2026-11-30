"use client";

import React from "react";
import type { Booking } from "@/types/booking";
import { formatTime } from "@/lib/format";
import { Check, Info } from "lucide-react";

interface StatusTrackerProps {
  booking: Booking;
}

export interface StepItem {
  id: number;
  label: string;
  state: "completed" | "current" | "upcoming";
}

export function getStepStates(booking: Booking): StepItem[] {
  const { status, vehicleConfirmation } = booking;
  const isVehicleConfirmed = Boolean(vehicleConfirmation?.confirmedAt);

  const steps: StepItem[] = [
    { id: 1, label: "Requested", state: "upcoming" },
    { id: 2, label: "Confirmed", state: "upcoming" },
    { id: 3, label: "Vehicle details shared", state: "upcoming" },
    { id: 4, label: "Picked up", state: "upcoming" },
    { id: 5, label: "Completed", state: "upcoming" },
  ];

  if (status === "requested") {
    steps[0].state = "current";
    return steps;
  }

  if (status === "confirmed") {
    steps[0].state = "completed";
    steps[1].state = "completed";
    if (isVehicleConfirmed) {
      steps[2].state = "completed";
      steps[3].state = "current";
    } else {
      steps[2].state = "current";
    }
    return steps;
  }

  if (status === "ongoing") {
    steps[0].state = "completed";
    steps[1].state = "completed";
    steps[2].state = "completed";
    steps[3].state = "completed";
    steps[4].state = "current";
    return steps;
  }

  if (status === "completed") {
    steps[0].state = "completed";
    steps[1].state = "completed";
    steps[2].state = "completed";
    steps[3].state = "completed";
    steps[4].state = "completed";
    return steps;
  }

  // Failed / Cancelled statuses
  if (status === "cancelled_by_customer" || status === "cancelled_by_publisher") {
    if (!booking.confirmedAt) {
      steps[0].state = "current";
    } else {
      steps[0].state = "completed";
      steps[1].state = "completed";
      if (isVehicleConfirmed) {
        steps[2].state = "completed";
      }
    }
    return steps;
  }

  if (status === "rejected" || status === "expired") {
    steps[0].state = "current";
    return steps;
  }

  if (status === "vehicle_unavailable") {
    steps[0].state = "completed";
    steps[1].state = "completed";
    return steps;
  }

  if (status === "handover_declined" || status === "no_show") {
    steps[0].state = "completed";
    steps[1].state = "completed";
    if (isVehicleConfirmed) {
      steps[2].state = "completed";
    }
    return steps;
  }

  return steps;
}

export function getWhatHappensNext(booking: Booking): string {
  const { status, responseDeadlineAt, vehicleConfirmation } = booking;

  switch (status) {
    case "requested":
      if (responseDeadlineAt) {
        return `The owner has until ${formatTime(responseDeadlineAt)} to review and accept your request. We will notify you once they reply.`;
      }
      return "The owner is reviewing your request. We will notify you once they reply.";

    case "confirmed":
      if (vehicleConfirmation?.confirmedAt) {
        return "Your vehicle details have been shared. Inspect the vehicle at pickup and verify the registration and chassis number before starting your trip.";
      }
      return "The owner confirms the exact vehicle about 24 hours before pickup. We will notify you once details are shared.";

    case "ongoing":
      return "Your trip is currently active. Please return the vehicle at the agreed time and mark the trip as completed.";

    case "completed":
      return "Trip completed. You can leave a review of your experience with the owner and vehicle.";

    case "cancelled_by_customer":
      return "This booking was cancelled by you.";

    case "cancelled_by_publisher":
      return "This booking was cancelled by the owner. You can review similar available vehicles below.";

    case "rejected":
      return "This booking request was declined by the owner. Please browse alternative vehicles below.";

    case "expired":
      return "This booking request expired without a response from the owner. You can send a new request to another vehicle.";

    case "vehicle_unavailable":
      return "The owner reported that this vehicle cannot be provided. You can choose from similar alternative options below.";

    case "handover_declined":
      return "Handover was declined by the owner because valid ID or driving license could not be verified.";

    case "no_show":
      return "This booking was marked as a no-show because the pickup time passed without collection.";

    default:
      return "Please follow the instructions on this page for your booking.";
  }
}

export function WhatHappensNextCard({ booking }: StatusTrackerProps) {
  const message = getWhatHappensNext(booking);
  return (
    <div className="rounded-[20px] bg-(--brand-tint) p-5 sm:p-6 text-(--brand)">
      <div className="flex items-start gap-3">
        <Info className="h-5 w-5 shrink-0 text-(--brand) mt-0.5" />
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-(--brand)">
            What happens next
          </p>
          <p className="mt-1 text-sm font-medium text-(--ink) leading-relaxed">
            {message}
          </p>
        </div>
      </div>
    </div>
  );
}

export function BookingStatusTracker({ booking }: StatusTrackerProps) {
  const steps = getStepStates(booking);

  return (
    <div className="rounded-[24px] bg-(--surface) p-6 sm:p-8 border-0 shadow-none">
      <h2 className="text-xs font-bold uppercase tracking-wider text-(--ink-soft)">
        Trip Progress
      </h2>

      {/* Progress steps */}
      <ol className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-5 sm:gap-2" role="list">
        {steps.map((step) => {
          const isCompleted = step.state === "completed";
          const isCurrent = step.state === "current";

          return (
            <li
              key={step.id}
              className={`relative flex sm:flex-col gap-3 sm:gap-2 pl-4 sm:pl-0 border-l-2 sm:border-l-0 sm:border-t-2 pt-0 sm:pt-3 transition-colors ${
                isCompleted
                  ? "border-(--brand) text-(--ink)"
                  : isCurrent
                  ? "border-(--brand) text-(--brand)"
                  : "border-(--line) text-(--ink-soft)"
              }`}
            >
              <div className="flex items-center gap-2">
                {isCompleted ? (
                  <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-(--brand) text-white">
                    <Check className="h-3.5 w-3.5 stroke-[3]" />
                  </span>
                ) : isCurrent ? (
                  <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-(--brand) text-white font-bold text-xs ring-4 ring-(--brand-tint)">
                    {step.id}
                  </span>
                ) : (
                  <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-(--ink-soft) border border-(--line) font-medium text-xs">
                    {step.id}
                  </span>
                )}
                <span className="text-[11px] font-bold uppercase tracking-wider text-(--ink-soft) sm:hidden">
                  Step {step.id}
                </span>
              </div>
              <span
                className={`text-xs font-semibold leading-snug ${
                  isCurrent
                    ? "text-(--brand)"
                    : isCompleted
                    ? "text-(--ink)"
                    : "text-(--ink-soft)"
                }`}
              >
                {step.label}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
