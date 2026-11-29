import { describe, it, expect, vi } from "vitest";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";

// Mock the destination and vehicle API calls
vi.mock("@/lib/api/destinations", () => ({
  serverGetActiveDestinations: vi.fn().mockResolvedValue([
    {
      _id: "dest-1",
      name: "Goa",
      slug: "goa",
      state: "Goa",
      isActive: true,
      vehicleCount: 25,
    },
    {
      _id: "dest-2",
      name: "Manali",
      slug: "manali",
      state: "Himachal Pradesh",
      isActive: true,
      vehicleCount: 15,
    },
  ]),
}));

vi.mock("@/lib/api/server", () => ({
  serverFetch: vi.fn().mockResolvedValue({
    items: [
      {
        _id: "veh-1",
        brand: "Royal Enfield",
        model: "Classic 350",
      },
    ],
  }),
}));

describe("Plan 9: SEO, Sitemap, Robots, and Performance Directives", () => {
  describe("robots.ts", () => {
    it("returns correct crawler rules and references sitemap", () => {
      const robotsConfig = robots();
      expect(robotsConfig).toBeDefined();
      expect(robotsConfig.sitemap).toContain("/sitemap.xml");

      const rules = Array.isArray(robotsConfig.rules)
        ? robotsConfig.rules[0]
        : robotsConfig.rules;

      expect(rules).toBeDefined();
      expect(rules?.userAgent).toBe("*");

      // Allowed public paths
      const allowed = Array.isArray(rules?.allow)
        ? rules?.allow
        : [rules?.allow];
      expect(allowed).toContain("/");
      expect(allowed).toContain("/destinations");
      expect(allowed).toContain("/how-it-works");
      expect(allowed).toContain("/help");
      expect(allowed).toContain("/terms");
      expect(allowed).toContain("/privacy");

      // Disallowed private paths
      const disallowed = Array.isArray(rules?.disallow)
        ? rules?.disallow
        : [rules?.disallow];
      expect(disallowed).toContain("/api/*");
      expect(disallowed).toContain("/book/*");
      expect(disallowed).toContain("/bookings/*");
      expect(disallowed).toContain("/profile/*");
      expect(disallowed).toContain("/styleguide");
    });
  });

  describe("sitemap.ts", () => {
    it("generates static public routes, destinations, and active vehicles", async () => {
      const entries = await sitemap();
      expect(entries).toBeDefined();
      expect(Array.isArray(entries)).toBe(true);

      const urls = entries.map((e) => e.url);

      // Static routes
      expect(urls.some((u) => u.endsWith("/destinations"))).toBe(true);
      expect(urls.some((u) => u.endsWith("/how-it-works"))).toBe(true);
      expect(urls.some((u) => u.endsWith("/help"))).toBe(true);
      expect(urls.some((u) => u.endsWith("/terms"))).toBe(true);
      expect(urls.some((u) => u.endsWith("/privacy"))).toBe(true);

      // Dynamic destination routes from API mock
      expect(urls.some((u) => u.includes("/destinations/goa"))).toBe(true);
      expect(urls.some((u) => u.includes("/destinations/manali"))).toBe(true);

      // Dynamic vehicle routes from API mock
      expect(urls.some((u) => u.includes("/vehicles/veh-1"))).toBe(true);
    });
  });
});
