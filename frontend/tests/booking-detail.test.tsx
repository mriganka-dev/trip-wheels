import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import {
  BookingStatusTracker,
  WhatHappensNextCard,
  getStepStates,
  getWhatHappensNext,
} from "@/components/booking/booking-status-tracker";
import { ResponseCountdown } from "@/components/booking/response-countdown";
import type { Booking } from "@/types/booking";

const mockBookingBase: Booking = {
  _id: "bkg_detail_101",
  bookingCode: "BK-101",
  customer: {
    _id: "usr_cust_1",
    fullName: "Rahul Sharma",
    phone: "+919876543210",
  },
  publisher: {
    _id: "usr_pub_1",
    fullName: "Vikram Malhotra",
    phone: "+919876543211",
  },
  vehicle: {
    _id: "veh_101",
    brand: "Hyundai",
    model: "Creta",
    year: 2023,
    type: "car",
    transmission: "automatic",
    fuelType: "petrol",
    publisherRole: "individual",
    images: [{ url: "/vehicles/creta.webp", isPrimary: true }],
    pricing: { perDay: 2800 },
  } as unknown as Booking["vehicle"],
  startAt: new Date(Date.now() + 86400000).toISOString(),
  endAt: new Date(Date.now() + 172800000).toISOString(),
  durationHours: 24,
  pricingSnapshot: {
    perDay: 2800,
    estimatedTotal: 2800,
    deposit: 3000,
  },
  pickup: {
    mode: "fixed",
    address: "MG Road Station Hub",
    landmark: "Near Metro Gate 2",
  },
  status: "requested",
  responseDeadlineAt: new Date(Date.now() + 7200000).toISOString(),
  statusHistory: [
    {
      status: "requested",
      at: new Date().toISOString(),
    },
  ],
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

describe("Booking detail status tracker and what happens next", () => {
  it("computes correct steps for requested booking", () => {
    const steps = getStepStates(mockBookingBase);
    expect(steps[0].state).toBe("current");
    expect(steps[1].state).toBe("upcoming");
    expect(steps[2].state).toBe("upcoming");
    expect(steps[3].state).toBe("upcoming");
    expect(steps[4].state).toBe("upcoming");
  });

  it("computes correct steps for confirmed booking before vehicle details are shared", () => {
    const booking: Booking = {
      ...mockBookingBase,
      status: "confirmed",
    };
    const steps = getStepStates(booking);
    expect(steps[0].state).toBe("completed");
    expect(steps[1].state).toBe("completed");
    expect(steps[2].state).toBe("current");
    expect(steps[3].state).toBe("upcoming");
    expect(steps[4].state).toBe("upcoming");
  });

  it("computes correct steps for confirmed booking with vehicle details shared", () => {
    const booking: Booking = {
      ...mockBookingBase,
      status: "confirmed",
      vehicleConfirmation: {
        confirmedAt: new Date().toISOString(),
        registrationNumber: "KA01AB1234",
        chassisNumber: "MAL12345678",
        color: "Polar White",
      },
    };
    const steps = getStepStates(booking);
    expect(steps[0].state).toBe("completed");
    expect(steps[1].state).toBe("completed");
    expect(steps[2].state).toBe("completed");
    expect(steps[3].state).toBe("current");
    expect(steps[4].state).toBe("upcoming");
  });

  it("computes correct steps for ongoing trip", () => {
    const booking: Booking = {
      ...mockBookingBase,
      status: "ongoing",
    };
    const steps = getStepStates(booking);
    expect(steps[0].state).toBe("completed");
    expect(steps[1].state).toBe("completed");
    expect(steps[2].state).toBe("completed");
    expect(steps[3].state).toBe("completed");
    expect(steps[4].state).toBe("current");
  });

  it("computes correct steps for completed trip", () => {
    const booking: Booking = {
      ...mockBookingBase,
      status: "completed",
    };
    const steps = getStepStates(booking);
    steps.forEach((s) => expect(s.state).toBe("completed"));
  });

  it("returns appropriate message for requested status in what happens next", () => {
    const msg = getWhatHappensNext(mockBookingBase);
    expect(msg).toContain("review and accept your request");
  });

  it("renders BookingStatusTracker component with 5 step labels", () => {
    render(<BookingStatusTracker booking={mockBookingBase} />);
    expect(screen.getByText("Requested")).toBeInTheDocument();
    expect(screen.getByText("Confirmed")).toBeInTheDocument();
    expect(screen.getByText("Vehicle details shared")).toBeInTheDocument();
    expect(screen.getByText("Picked up")).toBeInTheDocument();
    expect(screen.getByText("Completed")).toBeInTheDocument();
  });

  it("renders WhatHappensNextCard component with guidance", () => {
    render(<WhatHappensNextCard booking={mockBookingBase} />);
    expect(screen.getByText("What happens next")).toBeInTheDocument();
    expect(screen.getByText(/review and accept your request/i)).toBeInTheDocument();
  });

  it("renders ResponseCountdown with remaining time", () => {
    render(<ResponseCountdown deadline={mockBookingBase.responseDeadlineAt!} />);
    expect(screen.getByText(/The owner has until/i)).toBeInTheDocument();
    expect(screen.getByText(/Time remaining:/i)).toBeInTheDocument();
  });
});
