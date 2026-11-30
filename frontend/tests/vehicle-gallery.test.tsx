import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { VehicleGallery } from "@/components/vehicle/vehicle-gallery";
import type { VehicleImage } from "@/types/vehicle";

const mockImages: VehicleImage[] = [
  { url: "https://res.cloudinary.com/demo/image/upload/sample1.jpg", isPrimary: true },
  { url: "https://res.cloudinary.com/demo/image/upload/sample2.jpg", isPrimary: false },
];

describe("VehicleGallery component", () => {
  it("renders the primary image with alt text", () => {
    render(<VehicleGallery images={mockImages} title="Royal Enfield Classic" />);

    const img = screen.getByAltText("Royal Enfield Classic - Photo 1 of 2");
    expect(img).toBeDefined();
    expect(screen.getByText("1 / 2")).toBeDefined();
  });

  it("navigates to next photo on Next button click", () => {
    render(<VehicleGallery images={mockImages} title="Royal Enfield Classic" />);

    const nextBtn = screen.getByLabelText("Next photo");
    fireEvent.click(nextBtn);

    expect(screen.getByText("2 / 2")).toBeDefined();
    expect(screen.getByAltText("Royal Enfield Classic - Photo 2 of 2")).toBeDefined();
  });
});
