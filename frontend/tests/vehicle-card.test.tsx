import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { VehicleCard } from "@/components/vehicle/vehicle-card";
import type { Vehicle } from "@/types/vehicle";

const mockVehicle: Vehicle = {
  _id: "veh-1",
  brand: "Royal Enfield",
  model: "Classic 350",
  year: 2023,
  type: "bike",
  transmission: "manual",
  fuelType: "petrol",
  images: [{ url: "https://res.cloudinary.com/demo/image/upload/sample.jpg", isPrimary: true }],
  pricing: { perDay: 1200, perHour: 100 },
  pickup: { mode: "fixed", landmark: "Near Train Station" },
  publisher: { fullName: "Ramesh Rentals" },
  destination: { _id: "dest-1", name: "Digha", slug: "digha" },
  ratingAvg: 4.8,
  ratingCount: 24,
};

describe("VehicleCard component", () => {
  it("renders vehicle brand, model, and price", () => {
    render(<VehicleCard vehicle={mockVehicle} from="2026-11-20T09:00" to="2026-11-22T19:00" />);

    expect(screen.getByText("Royal Enfield Classic 350")).toBeDefined();
    expect(screen.getByText("Ramesh Rentals")).toBeDefined();
    expect(screen.getByText("Near Train Station")).toBeDefined();
    expect(screen.getByText("₹1,200")).toBeDefined();
  });

  it("carries from and to dates in the vehicle link", () => {
    render(<VehicleCard vehicle={mockVehicle} from="2026-11-20T09:00" to="2026-11-22T19:00" />);

    const link = screen.getByRole("link");
    expect(link.getAttribute("href")).toContain("/vehicles/veh-1?from=2026-11-20T09%3A00&to=2026-11-22T19%3A00");
  });
});
