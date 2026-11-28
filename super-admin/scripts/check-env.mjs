import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const SCAN_DIRS = ["app", "components", "hooks", "lib", "types", "scripts"];
const EXTENSIONS = new Set([".ts", ".tsx", ".js", ".jsx", ".mjs"]);

const ENV_ALLOWED_FILES = new Set(["lib/env.ts", "next.config.ts"]);

function walk(dir, files = []) {
  if (!fs.existsSync(dir)) return files;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "node_modules" || entry.name === ".next") continue;
      walk(full, files);
    } else if (EXTENSIONS.has(path.extname(entry.name))) {
      files.push(full);
    }
  }
  return files;
}

const errors = [];

// Check for forbidden env files
for (const forbidden of [".env.local", ".env.example", ".env.development", ".env.production"]) {
  if (fs.existsSync(path.join(ROOT, forbidden))) {
    errors.push(`Forbidden env file present: ${forbidden}`);
  }
}

for (const dir of SCAN_DIRS) {
  const files = walk(path.join(ROOT, dir));
  for (const file of files) {
    const rel = path.relative(ROOT, file).replace(/\\/g, "/");
    if (rel === "scripts/check-env.mjs") continue;

    const content = fs.readFileSync(file, "utf8");
    const lines = content.split(/\r?\n/);

    lines.forEach((line, idx) => {
      if (/\bNEXT_PUBLIC_/.test(line)) {
        errors.push(`${rel}:${idx + 1}: NEXT_PUBLIC_ variable is forbidden`);
      }
      if (/import\.meta\.env/.test(line)) {
        errors.push(`${rel}:${idx + 1}: import.meta.env is forbidden`);
      }
      if (/\bVITE_/.test(line)) {
        errors.push(`${rel}:${idx + 1}: VITE_ variable is forbidden`);
      }
      if (/\bprocess\.env\b/.test(line) && !ENV_ALLOWED_FILES.has(rel)) {
        errors.push(`${rel}:${idx + 1}: process.env is only allowed in lib/env.ts and next.config.ts`);
      }
    });
  }
}

if (errors.length > 0) {
  console.error("check:env failed:");
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log("check:env passed.");
