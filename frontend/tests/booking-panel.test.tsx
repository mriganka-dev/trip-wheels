import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BookingPanel } from "@/components/vehicle/booking-panel";
import type { Vehicle } from "@/types/vehicle";

const mockPush = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
  }),
}));

vi.mock("@/hooks/use-auth", () => ({
  useAuth: () => ({
    isAuthenticated: false,
    user: null,
  }),
}));

const mockVehicle: Vehicle = {
  _id: "veh-test-1",
  brand: "Hyundai",
  model: "Creta",
  year: 2023,
  type: "car",
  transmission: "automatic",
  fuelType: "petrol",
  images: [{ url: "https://res.cloudinary.com/demo/image/upload/sample.jpg" }],
  pricing: { perDay: 2500, perHour: 200, deposit: 5000 },
  pickup: { mode: "fixed", address: "Station Road, Digha" },
  publisher: { fullName: "Digha Car Rentals" },
  destination: { _id: "dest-1", name: "Digha", slug: "digha" },
};

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: false },
  },
});

function renderWithClient(ui: React.ReactElement) {
  return render(
    <QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>
  );
}

describe("BookingPanel component", () => {
  it("renders daily rate and Request to book button", () => {
    renderWithClient(<BookingPanel vehicle={mockVehicle} />);

    expect(screen.getAllByText("₹2,500").length).toBeGreaterThan(0);
    expect(screen.getAllByRole("button", { name: /request to book/i }).length).toBeGreaterThan(0);
  });

  it("prompts to select dates when submitted without dates", () => {
    renderWithClient(<BookingPanel vehicle={mockVehicle} />);

    const bookButtons = screen.getAllByRole("button", { name: /select travel dates/i });
    fireEvent.click(bookButtons[0]);

    expect(screen.getByText("Please select both pickup and return dates.")).toBeDefined();
    expect(mockPush).not.toHaveBeenCalled();
  });
});
