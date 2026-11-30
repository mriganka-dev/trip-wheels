import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import {
  isStandalone,
  isIos,
  isPwaPromptDismissed,
  dismissPwaPrompt,
} from "@/lib/pwa";
import manifest from "@/app/manifest";

describe("Plan 8: PWA, Push Notifications and Install Experience", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  afterEach(() => {
    localStorage.clear();
  });

  describe("Web App Manifest", () => {
    it("exports valid manifest with standalone display and design token colors", () => {
      const data = manifest();
      expect(data.name).toBe("Trip Wheels");
      expect(data.short_name).toBe("Trip Wheels");
      expect(data.display).toBe("standalone");
      expect(data.start_url).toBe("/");
      expect(data.background_color).toBe("#FFFFFF");
      expect(data.theme_color).toBe("#1650E0");
      expect(data.icons).toHaveLength(3);
      expect(data.icons?.[0].sizes).toBe("192x192");
      expect(data.icons?.[1].sizes).toBe("512x512");
      expect(data.icons?.[2].purpose).toBe("maskable");
    });
  });

  describe("PWA Environment Detection", () => {
    it("detects standalone mode from matchMedia", () => {
      const matchMediaMock = vi.fn().mockImplementation((query: string) => ({
        matches: query === "(display-mode: standalone)",
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }));

      vi.stubGlobal("matchMedia", matchMediaMock);
      expect(isStandalone()).toBe(true);
    });

    it("detects iOS devices from userAgent", () => {
      const originalNavigator = window.navigator;
      vi.stubGlobal("navigator", {
        ...originalNavigator,
        userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X)",
      });

      expect(isIos()).toBe(true);
    });
  });

  describe("Install Prompt Dismissal Handling", () => {
    it("reports prompt not dismissed by default", () => {
      expect(isPwaPromptDismissed()).toBe(false);
    });

    it("saves 14 days dismissal to localStorage and verifies active status", () => {
      dismissPwaPrompt(14);
      expect(isPwaPromptDismissed()).toBe(true);

      const stored = localStorage.getItem("tw_pwa_dismissed_until");
      expect(stored).toBeTruthy();
      const until = Number(stored);
      const expectedMin = Date.now() + 13 * 24 * 60 * 60 * 1000;
      expect(until).toBeGreaterThan(expectedMin);
    });

    it("evaluates expired dismissal as false", () => {
      const pastTime = Date.now() - 10000;
      localStorage.setItem("tw_pwa_dismissed_until", String(pastTime));
      expect(isPwaPromptDismissed()).toBe(false);
    });
  });
});
