import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");

const targetDirs = ["src", "tests", "scripts"];
const targetFiles = ["README.md"];
const allowedExtensions = new Set([".ts", ".tsx", ".js", ".jsx", ".mjs", ".css", ".md", ".html"]);

const EM_DASH = String.fromCharCode(0x2014);
const EN_DASH = String.fromCharCode(0x2013);

const EMOJI_REGEX = /[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F1E6}-\u{1F1FF}]/u;

const templateLabelsPath = path.join(__dirname, "template-labels.txt");
const templateLabels = fs.existsSync(templateLabelsPath)
  ? fs
      .readFileSync(templateLabelsPath, "utf8")
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l.length > 0 && !l.startsWith("#"))
  : [];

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
    name: "Gradient styling",
    test: (line) => {
      const lower = line.toLowerCase();
      return (
        lower.includes("gradient") ||
        line.includes("linearGradient") ||
        line.includes("radialGradient")
      );
    },
  },
  {
    name: "Glass or blur effect",
    test: (line) => {
      const lower = line.toLowerCase();
      return lower.includes("backdrop-") || /\bblur\b/.test(lower) || lower.includes("blur-");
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
    name: "Create Next App template text",
    test: (line) => {
      const p = ["Create", "Next", "App"].join(" ");
      return line.includes(p);
    },
  },
  {
    name: "WhatsApp link or button reference",
    test: (line) => {
      const lower = line.toLowerCase();
      return lower.includes("wa.me") || lower.includes("api.whatsapp.com");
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
  {
    name: "Dummy data marker",
    skipTests: true,
    test: (line) => {
      const lower = line.toLowerCase();
      return (
        /\blorem\b/.test(lower) ||
        /\bfaker\b/.test(lower) ||
        lower.includes("@faker-js") ||
        lower.includes("example.com") ||
        /\bacme\b/.test(lower) ||
        lower.includes("shadcn.jpg") ||
        /from\s+["'](@|src)\/(data|fixtures)\b/.test(line)
      );
    },
  },
  {
    name: "Forbidden template label",
    skipTests: true,
    test: (line) => {
      return templateLabels.some((label) => line.includes(label));
    },
  },
];

const violations = [];

function checkFile(filePath) {
  if (filePath === __filename || filePath === templateLabelsPath) {
    return;
  }

  const relPath = path.relative(rootDir, filePath).replace(/\\/g, "/");
  const isTestFile = relPath.startsWith("tests/");

  if (!isTestFile && /\b(mock|dummy)\b/i.test(path.basename(filePath))) {
    violations.push({
      file: relPath,
      line: 1,
      rule: "Dummy or mock file name outside tests/",
      text: path.basename(filePath),
    });
  }

  const content = fs.readFileSync(filePath, "utf8");
  const lines = content.split(/\r?\n/);

  lines.forEach((line, index) => {
    const lineNum = index + 1;
    for (const rule of rules) {
      if (rule.skipTests && isTestFile) continue;
      if (rule.test(line)) {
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
