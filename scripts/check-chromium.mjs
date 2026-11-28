#!/usr/bin/env node
/**
 * check-chromium.mjs — Verify Chromium is available for Playwright browser tests.
 *
 * The `test:browser* scripts require a Chromium binary. If it is missing,
 * print a clear message and exit with a skip code so CI can distinguish
 * "not run" from "failed".
 */

import { execSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";

const PLAYWRIGHT_CACHE = join(process.env.HOME || process.env.USERPROFILE || "", ".cache", "ms-playwright");

function chromiumAvailable() {
  // Check the Playwright cache for a Chromium revision
  if (existsSync(PLAYWRIGHT_CACHE)) {
    const revisions = existsSync(PLAYWRIGHT_CACHE)
      ? // eslint-disable-next-line no-undef
        []
      : [];
    try {
      const dirs = new (require("node:fs").readdirSync)(PLAYWRIGHT_CACHE);
      return dirs.some((d) => d.includes("chromium"));
    } catch {
      return false;
    }
  }
  return false;
}

function main() {
  if (chromiumAvailable()) {
    console.log("[check-chromium] Chromium found in Playwright cache — proceeding with browser tests.");
    process.exit(0);
  }

  console.error(
    "[check-chromium] Chromium not found. Browser tests require Chromium.\n" +
      "  Install it with:  npx playwright install chromium\n" +
      "  Then re-run:      npm run test:browser\n",
  );
  // Exit 78 (EX_CONFIG) — "skipped due to missing dependency", not a test failure.
  process.exit(78);
}

main();
