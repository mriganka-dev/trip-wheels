import { describe, expect, it } from "vitest";
import { settingsValidationSchema } from "@/lib/settings-diff";
import { DEFAULT_BUSINESS_SETTINGS } from "@/types/system";

describe("settingsValidationSchema", () => {
  it("accepts default business settings", () => {
    const result = settingsValidationSchema.safeParse(DEFAULT_BUSINESS_SETTINGS);
    expect(result.success).toBe(true);
  });

  it("rejects non-descending reminder hours", () => {
    const result = settingsValidationSchema.safeParse({
      ...DEFAULT_BUSINESS_SETTINGS,
      VEHICLE_CONFIRMATION_REMINDER_HOURS_BEFORE: [12, 24],
    });
    expect(result.success).toBe(false);
  });
});
