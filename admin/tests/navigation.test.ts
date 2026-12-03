import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import SidebarContent from "@/layouts/full/vertical/sidebar/sidebaritems";

describe("Navigation routes", () => {
  it("every sidebar item points to an existing App Router page", () => {
    const appDir = path.resolve(process.cwd(), "src/app");
    const routes: string[] = [];

    for (const group of SidebarContent) {
      if (group.url) {
        routes.push(group.url);
      }
      if ("items" in group && Array.isArray(group.items)) {
        for (const item of group.items) {
          if (item.url) {
            routes.push(item.url);
          }
        }
      }
    }

    expect(routes.length).toBeGreaterThan(0);

    for (const route of routes) {
      const clean = route.replace(/^\//, "");
      const candidates = [
        path.join(appDir, clean, "page.tsx"),
        path.join(appDir, "(dashboard)", clean, "page.tsx"),
      ];
      const exists = candidates.some((p) => fs.existsSync(p));
      expect(exists, `Missing page.tsx for route "${route}"`).toBe(true);
    }
  });
});
