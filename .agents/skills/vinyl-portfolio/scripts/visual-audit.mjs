import { chromium } from "@playwright/test";
import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { extname, join, resolve } from "node:path";

const outDir = resolve(process.argv[2] ?? "scratch-shots");
const distDir = resolve("dist");
mkdirSync(outDir, { recursive: true });

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".vtt": "text/vtt; charset=utf-8",
  ".json": "application/json",
};

const server = createServer((req, res) => {
  const urlPath = (req.url ?? "/").split("?")[0];
  let filePath = join(distDir, urlPath);
  if (existsSync(filePath) && statSync(filePath).isDirectory()) {
    filePath = join(filePath, "index.html");
  } else if (!existsSync(filePath) && existsSync(`${filePath}.html`)) {
    filePath = `${filePath}.html`;
  }
  if (!existsSync(filePath)) {
    res.writeHead(404);
    res.end("Not found");
    return;
  }
  const ext = extname(filePath);
  const contentType = MIME[ext] ?? "application/octet-stream";
  const body = readFileSync(filePath);
  const rangeMatch = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range ?? "");
  if (rangeMatch) {
    const start = Number(rangeMatch[1]);
    const end = rangeMatch[2]
      ? Math.min(Number(rangeMatch[2]), body.length - 1)
      : body.length - 1;
    if (start >= body.length || start > end) {
      res.writeHead(416, { "Content-Range": `bytes */${body.length}` });
      res.end();
      return;
    }
    res.writeHead(206, {
      "Content-Range": `bytes ${start}-${end}/${body.length}`,
      "Accept-Ranges": "bytes",
      "Content-Length": end - start + 1,
      "Content-Type": contentType,
    });
    res.end(body.subarray(start, end + 1));
    return;
  }
  res.writeHead(200, {
    "Content-Type": contentType,
    "Content-Length": body.length,
    "Accept-Ranges": "bytes",
  });
  res.end(body);
});

await new Promise((r) => server.listen(4329, "127.0.0.1", r));

const browser = await chromium.launch({
  channel: process.env.CI ? undefined : "chrome",
  headless: true,
});

try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 920 } });
  await page.goto("http://127.0.0.1:4329/", { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);

  // 1. Listening Station: Turntable + Liner Notes + 4-Record Rack
  await page.waitForTimeout(300);
  await page.screenshot({ path: resolve(outDir, "01-station-rack.png") });

  // 2. Scroll to Vinyl Rack & Hover Votify for Floating Elevation
  const rack = page.locator(".vinyl-rack");
  await rack.scrollIntoViewIfNeeded();
  await page.locator('[data-crate-record][data-slug="votify"]').hover();
  await page.waitForTimeout(480);
  await page.screenshot({ path: resolve(outDir, "02-rack-hover-float.png") });

  // 3. Full Record Page — Side A + Spinning Disc
  await page.goto("http://127.0.0.1:4329/proyecto/booost/", { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  await page.screenshot({ path: resolve(outDir, "03-sleeve-side-a.png") });

  // 4. Full Record Page — 3D Flipped Side B
  await page.locator('.view-switcher [data-view-tab="b"]').click();
  await page.waitForTimeout(700);
  await page.screenshot({ path: resolve(outDir, "04-sleeve-side-b.png") });

  // 5. Full Record Page — Macro Galleta Zoom (BOOOST & Votify)
  await page.locator('.view-switcher [data-view-tab="label"]').click();
  await page.waitForTimeout(450);
  await page.screenshot({ path: resolve(outDir, "05-sleeve-galleta.png") });

  await page.goto("http://127.0.0.1:4329/proyecto/votify/", { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.locator('.view-switcher [data-view-tab="label"]').click();
  await page.waitForTimeout(450);
  await page.screenshot({ path: resolve(outDir, "05b-votify-galleta.png") });

  // 6a & 6b. 1440x920 OptiQuery Linter Side A (Brand Identity) + Side B (Demo Stage)
  await page.goto("http://127.0.0.1:4329/proyecto/optiquery-linter/", { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  await page.screenshot({ path: resolve(outDir, "06a-optiquery-side-a.png") });
  await page.locator('.view-switcher [data-view-tab="b"]').click();
  await page.waitForTimeout(700);
  await page.screenshot({ path: resolve(outDir, "06b-optiquery-side-b-demo.png") });

  // 6c. 1280x720 OptiQuery Linter Macro Galleta Zoom + Overflow Check
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto("http://127.0.0.1:4329/proyecto/optiquery-linter/", { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.locator('.view-switcher [data-view-tab="label"]').click();
  await page.waitForTimeout(450);
  await page.screenshot({ path: resolve(outDir, "06-optiquery-galleta-720p.png") });

  const metrics = await page.locator(".label-zoom-galleta").evaluate((el) => ({
    scrollHeight: el.scrollHeight,
    clientHeight: el.clientHeight,
    overflowY: getComputedStyle(el).overflowY,
  }));
  console.log("OptiQuery 720p Galleta metrics:", JSON.stringify(metrics));

  // 6d, 6e, 6f. BiciCampus (10" Single) Side A, Side B Diagram, and 720p Label Zoom
  await page.setViewportSize({ width: 1440, height: 920 });
  await page.goto("http://127.0.0.1:4329/proyecto/bicicampus/", { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  await page.screenshot({ path: resolve(outDir, "06d-bicicampus-side-a.png") });
  await page.locator('.view-switcher [data-view-tab="b"]').click();
  await page.waitForTimeout(700);
  await page.screenshot({ path: resolve(outDir, "06e-bicicampus-side-b.png") });

  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto("http://127.0.0.1:4329/proyecto/bicicampus/", { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.locator('.view-switcher [data-view-tab="label"]').click();
  await page.waitForTimeout(450);
  await page.screenshot({ path: resolve(outDir, "06f-bicicampus-galleta-720p.png") });

  const bicicampusMetrics = await page.locator(".label-zoom-galleta").evaluate((el) => ({
    scrollHeight: el.scrollHeight,
    clientHeight: el.clientHeight,
    overflowY: getComputedStyle(el).overflowY,
  }));
  console.log("BiciCampus 720p Galleta metrics:", JSON.stringify(bicicampusMetrics));

  // 7 & 8. Mobile Station & Mobile Horizontal Rack (390x844)
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("http://127.0.0.1:4329/", { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  await page.screenshot({ path: resolve(outDir, "07-mobile-station.png") });
  await page.locator(".vinyl-rack").scrollIntoViewIfNeeded();
  await page.waitForTimeout(250);
  await page.screenshot({ path: resolve(outDir, "08-mobile-rack.png") });
} finally {
  await browser.close();
  server.closeAllConnections?.();
  server.close();
}
console.log("Captured 8 visual audit screenshots to", outDir);
