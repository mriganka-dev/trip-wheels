import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { SearchPanel } from "@/components/search/search-panel";
import type { Destination } from "@/types/destination";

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

const mockPush = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
  }),
}));

const mockDestinations: Destination[] = [
  {
    _id: "dest-1",
    name: "Digha",
    slug: "digha",
    state: "West Bengal",
    country: "India",
    isActive: true,
    landmarks: [
      {
        _id: "lm-1",
        name: "New Digha Beach",
        type: "other",
        location: { type: "Point", coordinates: [87.5, 21.6] },
      },
    ],
  },
  {
    _id: "dest-2",
    name: "Puri",
    slug: "puri",
    state: "Odisha",
    country: "India",
    isActive: true,
    landmarks: [
      {
        _id: "lm-2",
        name: "Jagannath Temple",
        type: "other",
        location: { type: "Point", coordinates: [85.8, 19.8] },
      },
    ],
  },
];

describe("SearchPanel component", () => {
  it("renders Bikes and Cars tabs", () => {
    renderWithClient(<SearchPanel destinations={mockDestinations} />);

    expect(screen.getByRole("tab", { name: "Bikes" })).toBeDefined();
    expect(screen.getByRole("tab", { name: "Cars" })).toBeDefined();
  });

  it("switches active tab when clicked", () => {
    renderWithClient(<SearchPanel destinations={mockDestinations} />);

    const carsTab = screen.getByRole("tab", { name: "Cars" });
    fireEvent.click(carsTab);

    expect(carsTab.getAttribute("aria-selected")).toBe("true");
  });

  it("shows validation error when submitted without destination", () => {
    renderWithClient(<SearchPanel destinations={mockDestinations} />);

    const submitBtn = screen.getByRole("button", { name: /find vehicles/i });
    fireEvent.click(submitBtn);

    expect(screen.getByText("Please select a destination.")).toBeDefined();
    expect(mockPush).not.toHaveBeenCalled();
  });
});
