import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { NotificationBell } from "@/components/notifications/notification-bell";
import { ISSUE_TYPE_LABELS, ISSUE_STATUS_CONFIG } from "@/lib/constants";

// Mock router
vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    refresh: vi.fn(),
  }),
  usePathname: () => "/notifications",
}));

// Mock notifications API
vi.mock("@/lib/api/notifications", () => ({
  getNotifications: vi.fn().mockResolvedValue({
    items: [
      {
        _id: "notif_1",
        title: "Booking Confirmed",
        body: "Your booking BK-101 has been confirmed by Vikram Malhotra.",
        createdAt: new Date().toISOString(),
        readAt: null,
        data: { bookingId: "bkg_101" },
      },
    ],
    unreadCount: 1,
    total: 1,
  }),
  markNotificationRead: vi.fn().mockResolvedValue({}),
  markAllNotificationsRead: vi.fn().mockResolvedValue({}),
}));

function renderWithClient(ui: React.ReactElement) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });
  return render(
    <QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>
  );
}

describe("Plan 7: Reviews, Issues, Notifications and Profile", () => {
  describe("Issue constants and labels", () => {
    it("defines user-friendly labels for all issue types", () => {
      expect(ISSUE_TYPE_LABELS.vehicle_mismatch).toBe("Vehicle does not match");
      expect(ISSUE_TYPE_LABELS.chassis_mismatch).toBe("Chassis number does not match");
      expect(ISSUE_TYPE_LABELS.registration_mismatch).toBe("Registration number does not match");
      expect(ISSUE_TYPE_LABELS.vehicle_damage_undisclosed).toBe("Damage not disclosed");
      expect(ISSUE_TYPE_LABELS.not_as_promised).toBe("Not as promised");
      expect(ISSUE_TYPE_LABELS.vehicle_unavailable_at_pickup).toBe("Vehicle not available at pickup");
      expect(ISSUE_TYPE_LABELS.misconduct).toBe("Owner behaviour");
      expect(ISSUE_TYPE_LABELS.other).toBe("Other");
    });

    it("defines status meta for issue lifecycle", () => {
      expect(ISSUE_STATUS_CONFIG.open.tone).toBe("warning");
      expect(ISSUE_STATUS_CONFIG.resolved.tone).toBe("positive");
      expect(ISSUE_STATUS_CONFIG.dismissed.tone).toBe("negative");
    });
  });

  describe("Notification Bell component", () => {
    it("renders bell button with aria label", async () => {
      renderWithClient(<NotificationBell />);
      const button = screen.getByRole("button", { name: /notifications/i });
      expect(button).toBeInTheDocument();
    });
  });
});
