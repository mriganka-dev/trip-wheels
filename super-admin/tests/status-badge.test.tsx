import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { StatusBadge } from "@/components/common/status-badge";

describe("StatusBadge", () => {
  it("renders mapped verification and booking labels", () => {
    render(
      <div>
        <StatusBadge domain="verification" status="pending" />
        <StatusBadge domain="booking" status="ongoing" />
      </div>
    );
    expect(screen.getByText("Waiting for review")).toBeInTheDocument();
    expect(screen.getByText("On trip")).toBeInTheDocument();
  });
});
