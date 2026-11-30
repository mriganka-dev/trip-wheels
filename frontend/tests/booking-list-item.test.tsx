import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { BookingListItem } from "@/components/booking/booking-list-item";
import type { Booking } from "@/types/booking";

const mockBooking: Booking = {
  _id: "book-1",
  bookingCode: "BK-123456",
  customer: {
    _id: "cust-1",
    fullName: "Rahul Sharma",
    email: "rahul@example.com",
    phone: "9876543210",
  },
  publisher: {
    _id: "pub-1",
    fullName: "Digha Wheels",
  },
  vehicle: {
    _id: "veh-1",
    brand: "Honda",
    model: "Activa 6G",
    year: 2023,
    type: "bike",
    transmission: "automatic",
    fuelType: "petrol",
    images: [{ url: "https://res.cloudinary.com/demo/image/upload/sample.jpg" }],
    pricing: { perDay: 500 },
    pickup: { mode: "fixed", address: "Sea Beach Road" },
    publisher: { fullName: "Digha Wheels" },
    destination: { _id: "dest-1", name: "Digha", slug: "digha" },
  },
  status: "requested",
  startAt: "2026-11-20T09:00:00.000Z",
  endAt: "2026-11-22T19:00:00.000Z",
  durationHours: 58,
  pickup: { mode: "fixed", address: "Sea Beach Road" },
  pricingSnapshot: { perDay: 500, estimatedTotal: 1000 },
  createdAt: "2026-11-19T10:00:00.000Z",
  updatedAt: "2026-11-19T10:00:00.000Z",
  statusHistory: [],
};

describe("BookingListItem component", () => {
  it("renders booking code, vehicle name, and status badge", () => {
    render(<BookingListItem booking={mockBooking} />);

    expect(screen.getByText("BK-123456")).toBeDefined();
    expect(screen.getByText("Honda Activa 6G")).toBeDefined();
    expect(screen.getByText("Waiting for the owner")).toBeDefined();
  });

  it("links to the booking details page", () => {
    render(<BookingListItem booking={mockBooking} />);

    const link = screen.getByRole("link", { name: "View" });
    expect(link.getAttribute("href")).toBe("/bookings/book-1");
  });
});
