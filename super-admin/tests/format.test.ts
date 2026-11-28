import { describe, expect, it } from "vitest";
import {
  formatCurrency,
  formatPercentage,
  formatPhone,
  getInitials,
} from "@/lib/format";

describe("format helpers", () => {
  it("formats INR currency without decimals", () => {
    expect(formatCurrency(1500)).toContain("1,500");
    expect(formatCurrency(null)).toBe("₹0");
  });

  it("formats Indian phone numbers", () => {
    expect(formatPhone("9876543210")).toBe("+91 98765 43210");
    expect(formatPhone("+919876543210")).toBe("+91 98765 43210");
  });

  it("formats percentages", () => {
    expect(formatPercentage(75.24)).toBe("75.2%");
    expect(formatPercentage(null)).toBe("0%");
  });

  it("computes initials", () => {
    expect(getInitials("Aarav Sharma")).toBe("AS");
    expect(getInitials("Priya")).toBe("PR");
    expect(getInitials(null)).toBe("AD");
  });
});
