import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { DestinationCard } from "@/components/home/destination-card";
import type { Destination } from "@/types/destination";

const mockDestination: Destination = {
  _id: "dest-1",
  name: "Darjeeling",
  slug: "darjeeling",
  state: "West Bengal",
  country: "India",
  isActive: true,
  landmarks: [
    {
      _id: "lm-1",
      name: "Tiger Hill",
      type: "other",
      location: { type: "Point", coordinates: [88.2, 27.0] },
    },
    {
      _id: "lm-2",
      name: "Mall Road",
      type: "other",
      location: { type: "Point", coordinates: [88.26, 27.04] },
    },
  ],
};

describe("DestinationCard component", () => {
  it("renders destination name and state", () => {
    render(<DestinationCard destination={mockDestination} />);

    expect(screen.getByText("Darjeeling")).toBeDefined();
    expect(screen.getByText("West Bengal")).toBeDefined();
    expect(screen.getByText("Near Tiger Hill, Mall Road")).toBeDefined();
  });

  it("links to the destination slug page", () => {
    render(<DestinationCard destination={mockDestination} />);

    const link = screen.getByRole("link");
    expect(link.getAttribute("href")).toBe("/destinations/darjeeling");
  });
});
