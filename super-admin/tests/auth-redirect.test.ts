import { describe, expect, it } from "vitest";
import { getSafeNextUrl } from "@/lib/auth-redirect";

describe("getSafeNextUrl", () => {
  it("allows safe internal paths", () => {
    expect(getSafeNextUrl("/verifications")).toBe("/verifications");
    expect(getSafeNextUrl("/bookings/123")).toBe("/bookings/123");
  });

  it("rejects external, protocol-relative, or auth paths", () => {
    expect(getSafeNextUrl("https://evil.test")).toBe("/");
    expect(getSafeNextUrl("//evil.test")).toBe("/");
    expect(getSafeNextUrl("/login")).toBe("/");
    expect(getSafeNextUrl("/forgot-password")).toBe("/");
    expect(getSafeNextUrl(null)).toBe("/");
  });
});
