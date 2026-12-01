import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const IGNORE_DIRS = new Set(["node_modules", ".next", ".git", "tests", "scripts"]);
const ALLOWED_NEXT_PUBLIC = new Set([
  "NEXT_PUBLIC_API_URL",
  "NEXT_PUBLIC_GOOGLE_CLIENT_ID",
  "NEXT_PUBLIC_VAPID_PUBLIC_KEY",
  "NEXT_PUBLIC_SITE_URL",
  "NEXT_PUBLIC_APP_URL",
  "NEXT_PUBLIC_CUSTOMER_SITE_URL",
  "NEXT_PUBLIC_SUPPORT_EMAIL",
]);

const errors = [];

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORE_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full);
    } else if (/\.(ts|tsx|js|jsx|mjs)$/.test(entry.name)) {
      const content = fs.readFileSync(full, "utf8");
      if (content.includes("import.meta.env")) {
        errors.push(`${path.relative(ROOT, full)}: contains import.meta.env`);
      }
      if (/\bVITE_[A-Z0-9_]+/.test(content)) {
        errors.push(`${path.relative(ROOT, full)}: contains VITE_ env var`);
      }
      const matches = content.match(/\bNEXT_PUBLIC_[A-Z0-9_]+/g) || [];
      for (const m of matches) {
        if (!ALLOWED_NEXT_PUBLIC.has(m)) {
          errors.push(`${path.relative(ROOT, full)}: disallowed env var ${m}`);
        }
      }
    }
  }
}

walk(ROOT);

if (errors.length > 0) {
  console.error("check:env failed:\n" + errors.join("\n"));
  process.exit(1);
}
console.log("check:env passed.");
