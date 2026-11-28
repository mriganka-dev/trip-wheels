import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const SCAN_DIRS = ["app", "components", "hooks", "lib", "types"];
const EXTENSIONS = new Set([".ts", ".tsx", ".js", ".jsx", ".css", ".mjs"]);

const FORBIDDEN_PATTERNS = [
  { name: "linearGradient", regex: /\blinearGradient\b/ },
  { name: "radialGradient", regex: /\bradialGradient\b/ },
  { name: "bg-gradient", regex: /\bbg-gradient-/ },
  { name: "backdrop- class", regex: /\bbackdrop-[a-z0-9-]+/ },
  { name: "em dash", regex: /\u2014/ },
  { name: "en dash", regex: /\u2013/ },
  {
    name: "emoji",
    regex: /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u,
  },
];

const DUMMY_PATTERNS = [
  { name: "lorem ipsum", regex: /\blorem\b/i },
  { name: "John Doe", regex: /\bJohn Doe\b/i },
  { name: "faker", regex: /@faker-js|\bfaker\b/i },
  { name: "example.com", regex: /example\.com/i },
  { name: "acme", regex: /\bacme\b/i },
  { name: "shadcn.jpg", regex: /shadcn\.jpg/i },
  {
    name: "data/fixtures import",
    regex: /from\s+["'][^"']*\/(data|fixtures)\//,
  },
];

const FORBIDDEN_FILENAMES = [/mock/i, /dummy/i];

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

for (const dir of SCAN_DIRS) {
  const files = walk(path.join(ROOT, dir));
  for (const file of files) {
    const rel = path.relative(ROOT, file).replace(/\\/g, "/");
    const isTest = rel.startsWith("tests/") || rel.includes(".test.");

    if (!isTest) {
      for (const rx of FORBIDDEN_FILENAMES) {
        if (rx.test(path.basename(file))) {
          errors.push(`${rel}: forbidden filename pattern (${rx})`);
        }
      }
    }

    const content = fs.readFileSync(file, "utf8");
    const lines = content.split(/\r?\n/);

    lines.forEach((line, idx) => {
      for (const p of FORBIDDEN_PATTERNS) {
        if (p.regex.test(line)) {
          errors.push(`${rel}:${idx + 1}: forbidden ${p.name}`);
        }
      }
      if (!isTest) {
        for (const p of DUMMY_PATTERNS) {
          if (p.regex.test(line)) {
            errors.push(`${rel}:${idx + 1}: dummy data marker (${p.name})`);
          }
        }
      }
    });
  }
}

if (errors.length > 0) {
  console.error("check:style failed:");
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log("check:style passed.");
