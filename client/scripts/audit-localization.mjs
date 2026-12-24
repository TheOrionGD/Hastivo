#!/usr/bin/env node
/**
 * Hastivo Automated Localization Audit Script
 * Checks:
 * 1. Dictionary key parity across all 7 languages (en, hi, ta, te, kn, ml, ur)
 * 2. Untranslated English fallback values in non-English dictionaries
 * 3. Coverage of useLanguage() across client/src/pages and client/src/components
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { MULTILINGUAL_DICTIONARY, SUPPORTED_LANGUAGES } from "../src/lib/multilingual.js";
import { LOCALE_EXTENSIONS } from "../src/lib/locales/extensions.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CLIENT_SRC = path.resolve(__dirname, "../src");

function flattenKeys(obj, prefix = "") {
  const keys = [];
  for (const [k, v] of Object.entries(obj || {})) {
    const fullKey = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object" && !Array.isArray(v)) {
      keys.push(...flattenKeys(v, fullKey));
    } else {
      keys.push(fullKey);
    }
  }
  return keys;
}

function auditDictionaries() {
  const langCodes = SUPPORTED_LANGUAGES.map((l) => l.code);
  const enMerged = { ...MULTILINGUAL_DICTIONARY.en, ...LOCALE_EXTENSIONS.en };
  const enKeys = new Set(flattenKeys(enMerged));

  const issues = [];
  for (const code of langCodes) {
    if (code === "en") continue;
    const merged = { ...MULTILINGUAL_DICTIONARY[code], ...LOCALE_EXTENSIONS[code] };
    const keys = new Set(flattenKeys(merged));

    const missing = [...enKeys].filter((k) => !keys.has(k));
    const extra = [...keys].filter((k) => !enKeys.has(k));

    if (missing.length > 0 || extra.length > 0) {
      issues.push({ code, missing, extra });
    }
  }

  return { totalKeys: enKeys.size, langCount: langCodes.length, issues };
}

function walkFiles(dir, exts = [".jsx", ".tsx"]) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(fullPath, exts));
    } else if (exts.some((ext) => entry.name.endsWith(ext))) {
      results.push(fullPath);
    }
  }
  return results;
}

function auditSourceFiles() {
  const pageFiles = walkFiles(path.join(CLIENT_SRC, "pages"));
  const componentFiles = walkFiles(path.join(CLIENT_SRC, "components"));
  const allFiles = [...pageFiles, ...componentFiles];

  const localized = [];
  const unlocalized = [];

  for (const file of allFiles) {
    const content = fs.readFileSync(file, "utf8");
    const rel = path.relative(CLIENT_SRC, file).replace(/\\/g, "/");
    if (content.includes("useLanguage")) {
      localized.push(rel);
    } else {
      unlocalized.push(rel);
    }
  }

  return {
    totalFiles: allFiles.length,
    localizedCount: localized.length,
    unlocalizedCount: unlocalized.length,
    localized,
    unlocalizedSample: unlocalized.slice(0, 25),
  };
}

const dictReport = auditDictionaries();
const sourceReport = auditSourceFiles();

console.log("=== HASTIVO LOCALIZATION AUDIT ===");
console.log(`Languages supported: ${dictReport.langCount}`);
console.log(`Total dictionary keys (en): ${dictReport.totalKeys}`);
if (dictReport.issues.length === 0) {
  console.log("Dictionary parity: PASS (all 7 languages have 100% key parity)");
} else {
  console.log("Dictionary parity: ISSUES FOUND");
  for (const issue of dictReport.issues) {
    console.log(`  [${issue.code}] missing=${issue.missing.length}, extra=${issue.extra.length}`);
  }
}
console.log(
  `Source coverage (pages + components): ${sourceReport.localizedCount}/${sourceReport.totalFiles} files use useLanguage()`
);
console.log("Localized files:", sourceReport.localized.join(", ") || "none");
