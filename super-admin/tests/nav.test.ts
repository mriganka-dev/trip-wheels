import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { NAV_GROUPS } from "@/lib/nav";

describe("navigation routes", () => {
  it("has a page.tsx for every route in lib/nav.ts", () => {
    const appDir = path.resolve(process.cwd(), "app/(dashboard-layout)");

    for (const group of NAV_GROUPS) {
      for (const item of group.items) {
        const rel = item.href === "/" ? "page.tsx" : `${item.href.slice(1)}/page.tsx`;
        const fullPath = path.join(appDir, rel);
        expect(fs.existsSync(fullPath), `Missing page for ${item.href}`).toBe(
          true
        );
      }
    }
  });
});
