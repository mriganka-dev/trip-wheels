import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");

const targetDirs = ["app", "components", "lib", "hooks", "types", "tests", "scripts"];
const targetFiles = ["README.md", "proxy.ts"];
const allowedExtensions = new Set([".ts", ".tsx", ".js", ".jsx", ".mjs", ".css", ".md", ".html"]);

// Use dynamic character codes to prevent self-matching
const EM_DASH = String.fromCharCode(0x2014);
const EN_DASH = String.fromCharCode(0x2013);
const EMOJI_REGEX = /[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F1E6}-\u{1F1FF}]/u;

// Three allowed places for accent colour in the application plus token definition and styleguide
const ALLOWED_ACCENT_FILES = new Set([
  "app/globals.css",
  "components/ui/button.tsx",
  "components/ui/rating.tsx",
  "components/home/hero.tsx",
  "components/home/search-panel.tsx",
  "components/search/search-panel.tsx",
  "app/(dev)/styleguide/page.tsx",
  "scripts/check-style.mjs",
  "README.md",
  "GLOBAL_CONTEXT.md",
]);

function isAllowedAccentFile(relPath) {
  const normalized = relPath.replace(/\\/g, "/");
  return ALLOWED_ACCENT_FILES.has(normalized);
}

const rules = [
  {
    name: "Em dash or en dash",
    test: (line) => line.includes(EM_DASH) || line.includes(EN_DASH),
  },
  {
    name: "Emoji character",
    test: (line) => EMOJI_REGEX.test(line),
  },
  {
    name: "Placeholder name or text",
    test: (line) => {
      const lower = line.toLowerCase();
      const p1 = ["lorem", "ipsum"].join(" ");
      const p2 = ["john", "doe"].join(" ");
      return lower.includes(p1) || lower.includes(p2);
    },
  },
  {
    name: "Gradient styling in CSS or class names",
    test: (line, relPath) => {
      const isDoc = relPath.endsWith(".md");
      const lower = line.toLowerCase();
      if (isDoc) {
        return (
          lower.includes("bg-gradient") ||
          lower.includes("gradient-to") ||
          lower.includes("linear-gradient")
        );
      }
      return (
        lower.includes("bg-gradient") ||
        lower.includes("gradient-to") ||
        lower.includes("linear-gradient") ||
        lower.includes("radial-gradient") ||
        (/\bgradient\b/.test(lower) && (line.includes("class") || line.includes(":")))
      );
    },
  },
  {
    name: "Glass or blur effect",
    test: (line) => {
      const lower = line.toLowerCase();
      // Only flag backdrop- or blur when used in classes or CSS styles
      if (lower.includes("backdrop-")) return true;
      if (lower.includes("blur-")) return true;
      if (/\bblur\b/.test(lower) && (line.includes("class") || line.includes(":") || line.includes("filter"))) {
        return true;
      }
      return false;
    },
  },
  {
    name: "Sparkle or wand reference",
    test: (line) => {
      const lower = line.toLowerCase();
      return lower.includes("sparkle") || lower.includes("wand");
    },
  },
  {
    name: "Forbidden font Inter",
    test: (line) => {
      return (
        (line.includes("/font/google") && line.includes("Inter")) ||
        (line.includes("font-family") && line.includes("Inter")) ||
        (/\bInter\b/.test(line) && line.includes("font"))
      );
    },
  },
  {
    name: "Accent colour used outside allowed places",
    test: (line, relPath) => {
      if (isAllowedAccentFile(relPath)) {
        return false;
      }
      const lower = line.toLowerCase();
      return (
        lower.includes("--accent") ||
        lower.includes("bg-accent") ||
        lower.includes("text-accent") ||
        lower.includes("fill-accent") ||
        lower.includes("(--accent)")
      );
    },
  },
  {
    name: "Create Next App template text",
    test: (line) => {
      const p = ["Create", "Next", "App"].join(" ");
      return line.includes(p);
    },
  },
  {
    name: "Hype or rhetorical copy pattern",
    test: (line) => {
      const lower = line.toLowerCase();
      return (
        /it'?s not\b.+?\bit'?s\b/i.test(lower) ||
        /not just\b.+?\bbut\b/i.test(lower) ||
        lower.includes("more than just")
      );
    },
  },
];

const violations = [];

function checkFile(filePath) {
  if (filePath === __filename) {
    return;
  }

  const relPath = path.relative(rootDir, filePath).replace(/\\/g, "/");
  const content = fs.readFileSync(filePath, "utf8");
  const lines = content.split(/\r?\n/);

  lines.forEach((line, index) => {
    const lineNum = index + 1;
    for (const rule of rules) {
      if (rule.test(line, relPath)) {
        violations.push({
          file: relPath,
          line: lineNum,
          rule: rule.name,
          text: line.trim(),
        });
      }
    }
  });
}

function walkDir(dir) {
  if (!fs.existsSync(dir)) return;
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "node_modules" || entry.name === ".next") continue;
      walkDir(fullPath);
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name);
      if (allowedExtensions.has(ext)) {
        checkFile(fullPath);
      }
    }
  }
}

for (const dir of targetDirs) {
  walkDir(path.join(rootDir, dir));
}

for (const file of targetFiles) {
  const filePath = path.join(rootDir, file);
  if (fs.existsSync(filePath)) {
    checkFile(filePath);
  }
}

if (violations.length > 0) {
  console.error(`Style check failed with ${violations.length} violation(s):\n`);
  for (const v of violations) {
    console.error(`  ${v.file}:${v.line} - [${v.rule}]`);
    console.error(`    ${v.text}\n`);
  }
  process.exit(1);
} else {
  console.log("Style check passed with 0 violations.");
}
