import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.describe("Listening Station Rack & 3-View Sleeve — E2E & Accessibility", () => {
  test("1. loads BOOOST spinning with tonearm dropped, pauses & parks tonearm, and resumes", async ({
    page,
  }) => {
    await page.goto("/");

    const station = page.locator("[data-station-root]");
    await expect(station).toHaveAttribute("data-station-state", "playing");
    await expect(page.locator("[data-station-title]")).toHaveText("BOOOST");

    const galleta = page.locator("#station-turntable-disc .vinyl-galleta");
    const grooves = page.locator("#station-turntable-disc .vinyl-disc__spin-grooves");
    const t1 = await galleta.evaluate((el) => getComputedStyle(el).transform);
    const g1 = await grooves.evaluate((el) => getComputedStyle(el).transform);
    await page.waitForTimeout(320);
    const t2 = await galleta.evaluate((el) => getComputedStyle(el).transform);
    const g2 = await grooves.evaluate((el) => getComputedStyle(el).transform);
    expect(t2).not.toBe(t1);
    expect(g2).not.toBe(g1);

    // Playing stylus sits physically ON TOP of the vinyl platter
    const platterBox = await page.locator(".turntable-platter").boundingBox();
    const stylusPlaying = await page.locator(".tonearm-stylus").boundingBox();
    expect(platterBox).not.toBeNull();
    expect(stylusPlaying).not.toBeNull();
    expect(stylusPlaying!.x).toBeGreaterThanOrEqual(platterBox!.x);
    expect(stylusPlaying!.x + stylusPlaying!.width).toBeLessThanOrEqual(
      platterBox!.x + platterBox!.width
    );
    expect(stylusPlaying!.y).toBeGreaterThanOrEqual(platterBox!.y);
    expect(stylusPlaying!.y + stylusPlaying!.height).toBeLessThanOrEqual(
      platterBox!.y + platterBox!.height
    );

    const toggle = page.locator('[data-spin-toggle="station-turntable-disc"]');
    await expect(toggle).not.toHaveAttribute("aria-pressed");
    const armPlaying = await page
      .locator(".tonearm-pivot")
      .evaluate((el) => getComputedStyle(el).transform);

    await toggle.click();
    await expect(station).toHaveAttribute("data-station-state", "paused");
    await page.waitForTimeout(700);
    const armPaused = await page
      .locator(".tonearm-pivot")
      .evaluate((el) => getComputedStyle(el).transform);
    expect(armPaused).not.toBe(armPlaying);

    // Paused stylus parks outside the vinyl platter onto the rest cradle
    const stylusPaused = await page.locator(".tonearm-stylus").boundingBox();
    expect(stylusPaused).not.toBeNull();
    expect(stylusPaused!.x).toBeGreaterThan(platterBox!.x + platterBox!.width - 8);

    await toggle.click();
    await expect(station).toHaveAttribute("data-station-state", "playing");

    // Stepping through all 5 records via platter-next keeps turntable, button, rack, and index vertically stable
    await page.setViewportSize({ width: 1280, height: 720 });
    const samples: Array<{
      turntableY: number;
      nextY: number;
      rackY: number;
      indexH: number;
    }> = [];
    for (let i = 0; i < 5; i++) {
      const turntableBox = await page.locator(".turntable-stage").boundingBox();
      const nextBox = await page.locator("[data-platter-next]").boundingBox();
      const rackBox = await page.locator(".vinyl-rack").boundingBox();
      const indexBox = await page.locator(".shelf-index").boundingBox();
      expect(turntableBox).not.toBeNull();
      expect(nextBox).not.toBeNull();
      expect(rackBox).not.toBeNull();
      expect(indexBox).not.toBeNull();
      samples.push({
        turntableY: turntableBox!.y,
        nextY: nextBox!.y,
        rackY: rackBox!.y,
        indexH: indexBox!.height,
      });
      await page.locator("[data-platter-next]").click();
    }
    const span = (vals: number[]) => Math.max(...vals) - Math.min(...vals);
    expect(span(samples.map((s) => s.turntableY))).toBeLessThanOrEqual(2);
    expect(span(samples.map((s) => s.nextY))).toBeLessThanOrEqual(2);
    expect(span(samples.map((s) => s.rackY))).toBeLessThanOrEqual(2);
    expect(span(samples.map((s) => s.indexH))).toBeLessThanOrEqual(2);
  });

  test("2. clicking a shelf record or Open record link opens its project page directly", async ({
    page,
  }) => {
    await page.goto("/");

    const mercadito = page.locator('[data-crate-record][data-slug="mercadito"]');
    const booost = page.locator('[data-crate-record][data-slug="booost"]');

    await expect(booost).toHaveAttribute("data-on-platter", "true");
    await expect(mercadito).toHaveAttribute("data-on-platter", "false");
    await expect(page.locator("[data-station-disc-link]")).toHaveAttribute(
      "href",
      /\/proyecto\/booost\/?$/
    );

    await mercadito.click();
    await expect(page).toHaveURL(/\/proyecto\/mercadito\/?$/);
    await expect(page.locator("h1")).toHaveText("MercadITo");

    await page.goto("/");
    // Direct Open-Record link also navigates straight to the project page
    await page.locator('[data-open-record-direct="votify"]').click();
    await expect(page).toHaveURL(/\/proyecto\/votify\/?$/);
    await expect(page.locator("h1")).toHaveText("Votify");
  });

  test("3. supports floating hover elevation (>=25px) on the rack, 12\" vs 10\" scale, and arrow/Home/End keys", async ({
    page,
  }) => {
    await page.goto("/");

    await expect(page.locator(".vinyl-rack")).toBeVisible();
    await expect(page.locator("[data-crate-record]")).toHaveCount(5);

    const booost = page.locator('[data-crate-record][data-slug="booost"]');
    const votify = page.locator('[data-crate-record][data-slug="votify"]');
    const mercadito = page.locator('[data-crate-record][data-slug="mercadito"]');
    const bicicampus = page.locator('[data-crate-record][data-slug="bicicampus"]');

    const booostSpineBox = await booost.locator(".shelf-spine").boundingBox();
    const mercaditoSpineBox = await mercadito.locator(".shelf-spine").boundingBox();
    const bicicampusSpineBox = await bicicampus.locator(".shelf-spine").boundingBox();
    expect(booostSpineBox).not.toBeNull();
    expect(mercaditoSpineBox).not.toBeNull();
    expect(bicicampusSpineBox).not.toBeNull();
    // Razor-thin LP spine proportions (NOT fat books), and 10" singles stand shorter than 12" gatefold
    expect(booostSpineBox!.height).toBeGreaterThan(booostSpineBox!.width * 8);
    expect(mercaditoSpineBox!.height).toBeLessThan(booostSpineBox!.height);
    expect(bicicampusSpineBox!.height).toBeLessThan(booostSpineBox!.height);

    const restVotifyBox = await votify.locator(".shelf-spine").boundingBox();
    expect(restVotifyBox).not.toBeNull();
    await votify.hover();
    await page.waitForTimeout(420);
    const hoverVotifyBox = await votify.locator(".shelf-spine").boundingBox();
    expect(hoverVotifyBox).not.toBeNull();
    expect(hoverVotifyBox!.y).toBeLessThan(restVotifyBox!.y - 25);
    await expect(page.locator("[data-station-title]")).toHaveText("Votify");
    await expect(page.locator('[data-index-item="votify"]')).toHaveAttribute(
      "data-on-platter",
      "true"
    );

    const r0 = page.locator('[data-record-index="0"]');
    const r1 = page.locator('[data-record-index="1"]');
    const r4 = page.locator('[data-record-index="4"]');

    await r0.focus();
    await page.keyboard.press("ArrowRight");
    await expect(r1).toBeFocused();
    await page.keyboard.press("End");
    await expect(r4).toBeFocused();
    await page.keyboard.press("Home");
    await expect(r0).toBeFocused();
  });

  test("4. opens full record page with 3-view Side A / Side B 3D flip / Galleta zoom and prev/next navigation", async ({
    page,
  }) => {
    await page.goto("/");

    // Second click on active record (BOOOST) navigates to /proyecto/booost/
    await page.locator('[data-crate-record][data-slug="booost"]').click();
    await expect(page).toHaveURL(/\/proyecto\/booost\/?$/);
    await expect(page.locator("h1")).toHaveText("BOOOST");

    const panel = page.locator('[data-sleeve-panel="booost"]');
    const jacketWrap = panel.locator("[data-jacket-wrap]");
    const faceA = panel.locator('[data-face="a"]');
    const faceB = panel.locator('[data-face="b"]');
    const labelZoom = panel.locator("[data-label-zoom]");

    // Initial state: Side A active, Side B & Galleta inert
    await expect(panel).toHaveAttribute("data-view", "a");
    await expect(faceA).not.toHaveAttribute("inert", "");
    await expect(faceB).toHaveAttribute("inert", "");
    await expect(labelZoom).toHaveAttribute("inert", "");

    // Extracted disc on record page visibly spins (both galleta and grooves)
    const extractedGalleta = panel.locator(".sleeve-extracted-disc .vinyl-galleta");
    const eg1 = await extractedGalleta.evaluate((el) => getComputedStyle(el).transform);
    await page.waitForTimeout(320);
    const eg2 = await extractedGalleta.evaluate((el) => getComputedStyle(el).transform);
    expect(eg2).not.toBe(eg1);

    // Pause / Resume extracted disc button has no aria-pressed
    const spinToggle = panel.locator("[data-panel-spin-toggle]");
    await expect(spinToggle).not.toHaveAttribute("aria-pressed");
    await spinToggle.click();
    await expect(panel.locator(".sleeve-extracted-disc [data-disc]")).toHaveAttribute(
      "data-spinning",
      "false"
    );
    await spinToggle.click();
    await expect(panel.locator(".sleeve-extracted-disc [data-disc]")).toHaveAttribute(
      "data-spinning",
      "true"
    );

    // Side B hugs its real content height without vertical void while matching Side A width
    const boxA = await faceA.boundingBox();
    expect(boxA).not.toBeNull();
    const extractedDiscBox = await panel.locator(".sleeve-extracted-disc").boundingBox();
    expect(extractedDiscBox).not.toBeNull();
    expect(Math.abs(extractedDiscBox!.height / boxA!.height - 0.95)).toBeLessThanOrEqual(0.03);
    expect(Math.abs(extractedDiscBox!.width - extractedDiscBox!.height)).toBeLessThanOrEqual(2);

    // Flip to Side B using the bottom Side A flip button and keep keyboard focus off <body>
    await faceA.locator('[data-view-tab="b"]').click();
    await expect(panel).toHaveAttribute("data-view", "b");
    await expect(panel.locator('.view-switcher [data-view-tab="b"]')).toBeFocused();
    await expect(faceA).toHaveAttribute("inert", "");
    await expect(faceB).not.toHaveAttribute("inert", "");
    await expect(faceB.locator(".sleeve-b-notes")).toHaveCount(0);
    await expect(faceB.locator(".record-video-caption")).toHaveCount(0);
    await expect(faceB.locator("[data-demo-placeholder]")).toHaveCount(0);

    // BOOOST Side B renders ONLY the portrait 9:16 mobile demo video & plays cleanly
    const booostVideo = faceB.locator("video.record-video");
    await expect(booostVideo).toBeVisible();
    await expect(booostVideo).toHaveAttribute("poster", "/projects/booost/poster.webp");
    await expect(booostVideo.locator('source[type="video/mp4"]')).toHaveAttribute(
      "src",
      "/projects/booost/demo.mp4"
    );
    const booostVideoBox = await booostVideo.boundingBox();
    expect(booostVideoBox).not.toBeNull();
    expect(booostVideoBox!.height).toBeGreaterThan(booostVideoBox!.width);

    await page.waitForTimeout(700);
    await expect(faceB.locator("[data-video-error]")).toBeHidden();
    const playback = await booostVideo.evaluate(async (v: HTMLVideoElement) => {
      await v.play();
      await new Promise((r) => setTimeout(r, 400));
      const result = {
        t: v.currentTime,
        err: v.error?.message ?? null,
        w: v.videoWidth,
        h: v.videoHeight,
      };
      v.pause();
      return result;
    });
    expect(playback.err).toBeNull();
    expect(playback.t).toBeGreaterThan(0);
    expect(playback.w).toBe(720);
    expect(playback.h).toBe(1280);
    await expect(faceB.locator("[data-video-error]")).toBeHidden();

    const boxB = await faceB.boundingBox();
    expect(boxB).not.toBeNull();
    expect(Math.abs(boxB!.width - boxA!.width)).toBeLessThanOrEqual(2);
    expect(boxB!.height).toBeGreaterThan(400);
    expect(boxB!.height).toBeLessThan(920);
    const extractedDiscBoxB = await panel.locator(".sleeve-extracted-disc").boundingBox();
    expect(extractedDiscBoxB).not.toBeNull();
    expect(Math.abs(extractedDiscBoxB!.width - extractedDiscBoxB!.height)).toBeLessThanOrEqual(2);

    // Hash persistence survives reload (#side-b stays on Side B)
    await expect(page).toHaveURL(/#side-b$/);
    await page.reload();
    await expect(page.locator('[data-sleeve-panel="booost"]')).toHaveAttribute("data-view", "b");

    // Flip back to Side A using the bottom Side B flip button
    await faceB.locator('[data-view-tab="a"]').click();
    await expect(panel).toHaveAttribute("data-view", "a");
    await expect(panel.locator('.view-switcher [data-view-tab="a"]')).toBeFocused();
    await expect(faceA).not.toHaveAttribute("inert", "");
    await expect(faceB).toHaveAttribute("inert", "");

    // Ensure the word "Galleta" is gone from user-facing UI text
    expect(await page.locator("body").innerText()).not.toMatch(/galleta/i);

    // Zoom to Center Label Technical Specs -> verify centering, fit, dead-center spindle, and non-clipping zones
    await panel.locator('.view-switcher [data-view-tab="label"]').click();
    await expect(panel).toHaveAttribute("data-view", "label");
    await expect(jacketWrap).toHaveAttribute("inert", "");
    await expect(labelZoom).not.toHaveAttribute("inert", "");
    await expect(spinToggle).toBeHidden();

    await page.waitForTimeout(560);
    const galletaMetrics = await labelZoom.locator(".label-zoom-galleta").evaluate((el) => ({
      overflowY: getComputedStyle(el).overflowY,
      scrollHeight: el.scrollHeight,
      clientHeight: el.clientHeight,
    }));
    expect(galletaMetrics.overflowY).toBe("hidden");
    expect(galletaMetrics.scrollHeight).toBeLessThanOrEqual(galletaMetrics.clientHeight + 2);

    const stageBox = await panel.locator(".sleeve-stage").boundingBox();
    const vinylBox = await labelZoom.locator(".label-zoom-vinyl").boundingBox();
    const galletaBox = await labelZoom.locator(".label-zoom-galleta").boundingBox();
    const spindleBox = await labelZoom.locator(".zoom-galleta__spindle").boundingBox();
    const topBox = await labelZoom.locator(".zoom-galleta__top").boundingBox();
    const trackBox = await labelZoom.locator(".zoom-tracklist").boundingBox();

    expect(stageBox).not.toBeNull();
    expect(vinylBox).not.toBeNull();
    expect(galletaBox).not.toBeNull();
    expect(spindleBox).not.toBeNull();
    expect(topBox).not.toBeNull();
    expect(trackBox).not.toBeNull();

    // Vinyl disc horizontally centered within .sleeve-stage and clearly surrounds the center label
    expect(
      Math.abs(vinylBox!.x + vinylBox!.width / 2 - (stageBox!.x + stageBox!.width / 2))
    ).toBeLessThanOrEqual(3);
    expect(galletaBox!.width / vinylBox!.width).toBeLessThanOrEqual(0.65);

    // Spindle dead-center inside .label-zoom-galleta
    expect(
      Math.abs(spindleBox!.x + spindleBox!.width / 2 - (galletaBox!.x + galletaBox!.width / 2))
    ).toBeLessThanOrEqual(2);
    expect(
      Math.abs(spindleBox!.y + spindleBox!.height / 2 - (galletaBox!.y + galletaBox!.height / 2))
    ).toBeLessThanOrEqual(2);

    // Top catalog/title stays cleanly inside cream band bounds; tracklist strictly below 27% stripe & above spindle
    expect(topBox!.x).toBeGreaterThanOrEqual(galletaBox!.x + galletaBox!.width * 0.14);
    expect(topBox!.x + topBox!.width).toBeLessThanOrEqual(galletaBox!.x + galletaBox!.width * 0.86);
    expect(trackBox!.y).toBeGreaterThanOrEqual(galletaBox!.y + galletaBox!.height * 0.27);
    expect(trackBox!.y + trackBox!.height).toBeLessThanOrEqual(spindleBox!.y + 2);
    await expect(labelZoom.locator(".zoom-galleta__stamp")).toHaveCount(2);
    await expect(labelZoom.locator(".label-zoom-galleta__svg")).toBeVisible();

    // Return to Side A via Escape key, then click emerging vinyl disc to zoom back in
    await page.keyboard.press("Escape");
    await expect(panel).toHaveAttribute("data-view", "a");
    await expect(spinToggle).toBeVisible();
    await panel.locator("[data-zoom-disc]").click();
    await expect(panel).toHaveAttribute("data-view", "label");

    // Next record pager -> OptiQuery Linter Side B has the embedded demo video & poster
    await page.locator('[data-pager="next"]').click();
    await expect(page).toHaveURL(/\/proyecto\/optiquery-linter\/?$/);
    await expect(page.locator("h1")).toHaveText("OptiQuery Linter");

    await page.locator('.view-switcher [data-view-tab="b"]').click();
    const oqVideo = page.locator('[data-face="b"] video.record-video');
    await expect(oqVideo).toBeVisible();
    await expect(oqVideo).toHaveAttribute("poster", "/projects/optiquery-linter/poster.webp");
    await expect(oqVideo.locator('source[type="video/webm"]')).toHaveAttribute(
      "src",
      "/projects/optiquery-linter/demo.webm"
    );
    await expect(oqVideo.locator('source[type="video/mp4"]')).toHaveAttribute(
      "src",
      "/projects/optiquery-linter/demo.mp4"
    );
    await expect(oqVideo.locator("track")).toHaveCount(0);
  });

  test("5. works with JavaScript disabled (stacked Side A / Side B / Galleta and static disc)", async ({
    browser,
  }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();

    await page.goto("/");
    const galletaAnim = await page
      .locator("#station-turntable-disc .vinyl-galleta")
      .evaluate((el) => getComputedStyle(el).animationName);
    expect(galletaAnim).toBe("none");
    await expect(page.locator("#upv-coursework-panel")).toBeVisible();
    await expect(page.locator("[data-copy-email]")).toBeHidden();

    await page.locator('[data-crate-record][data-slug="votify"]').click();
    await expect(page).toHaveURL(/\/proyecto\/votify\/?$/);
    await expect(page.locator("h1")).toHaveText("Votify");
    await expect(page.locator('[data-face="a"]')).toBeVisible();
    await expect(page.locator('[data-face="b"]')).toBeVisible();
    await expect(page.locator("[data-label-zoom]")).toBeVisible();
    await expect(
      page.locator('[data-label-zoom] a[href*="Rikyola7w7/Votify_Microslop_-M11.05-"]')
    ).toBeVisible();

    await context.close();
  });

  test("6. switches ES <-> EN symmetrically on home and record pages", async ({
    page,
  }) => {
    await page.goto("/");
    await page.locator('[data-lang-target="en"]').click();
    await expect(page).toHaveURL(/\/en\/$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");

    await page.goto("/en/project/booost/");
    await expect(page.locator("h1")).toContainText("BOOOST");
    await page.locator('[data-lang-target="es"]').click();
    await expect(page).toHaveURL(/\/proyecto\/booost\/?$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "es");
  });

  test("7. renders horizontal rack on mobile (< 640px) with zero horizontal blowout or axe violations", async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: { width: 375, height: 812 },
    });
    const page = await context.newPage();
    await page.goto("/");

    const wallGrid = page.locator(".record-wall__grid");
    await expect(wallGrid).toBeVisible();
    await expect(page.locator("[data-crate-record]")).toHaveCount(5);

    const overflowMode = await wallGrid.evaluate(
      (el) => getComputedStyle(el).overflowX
    );
    expect(overflowMode).toBe("auto");

    const platterBox = await page.locator(".turntable-platter").boundingBox();
    expect(platterBox).not.toBeNull();
    expect(platterBox!.x).toBeGreaterThanOrEqual(0);
    expect(platterBox!.x + platterBox!.width).toBeLessThanOrEqual(375);
    expect(Math.abs(platterBox!.width - platterBox!.height)).toBeLessThanOrEqual(1);

    const discBox = await page.locator("#station-turntable-disc").boundingBox();
    expect(discBox).not.toBeNull();
    expect(Math.abs(discBox!.width - discBox!.height)).toBeLessThanOrEqual(1);
    expect(discBox!.x).toBeGreaterThanOrEqual(platterBox!.x);
    expect(discBox!.y).toBeGreaterThanOrEqual(platterBox!.y);
    expect(discBox!.x + discBox!.width).toBeLessThanOrEqual(
      platterBox!.x + platterBox!.width
    );
    expect(discBox!.y + discBox!.height).toBeLessThanOrEqual(
      platterBox!.y + platterBox!.height
    );
    const platterCx = platterBox!.x + platterBox!.width / 2;
    const platterCy = platterBox!.y + platterBox!.height / 2;
    const discCx = discBox!.x + discBox!.width / 2;
    const discCy = discBox!.y + discBox!.height / 2;
    expect(Math.abs(discCx - platterCx)).toBeLessThanOrEqual(1.5);
    expect(Math.abs(discCy - platterCy)).toBeLessThanOrEqual(1.5);

    await page.locator('[data-spin-toggle="station-turntable-disc"]').click();
    const galletaBox = await page
      .locator("#station-turntable-disc .vinyl-galleta")
      .boundingBox();
    expect(galletaBox).not.toBeNull();
    expect(galletaBox!.width).toBeGreaterThan(20);
    expect(Math.abs(galletaBox!.width - galletaBox!.height)).toBeLessThanOrEqual(1);
    expect(Math.abs(galletaBox!.x + galletaBox!.width / 2 - discCx)).toBeLessThanOrEqual(1.5);
    expect(Math.abs(galletaBox!.y + galletaBox!.height / 2 - discCy)).toBeLessThanOrEqual(1.5);

    const docWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(docWidth).toBeLessThanOrEqual(375);

    const results = await new AxeBuilder({ page }).analyze();
    const blocking = results.violations.filter(
      (v) => v.impact === "critical" || v.impact === "serious"
    );
    expect(blocking).toEqual([]);

    await context.close();
  });

  for (const url of [
    "/",
    "/en/",
    "/proyecto/bicicampus/",
    "/en/project/bicicampus/",
    "/proyecto/booost/",
    "/en/project/booost/",
    "/proyecto/optiquery-linter/",
    "/en/project/optiquery-linter/",
  ]) {
    test(`8. passes axe-core with zero critical or serious violations on ${url}`, async ({
      page,
    }) => {
      await page.goto(url);
      const results = await new AxeBuilder({ page }).analyze();
      const blocking = results.violations.filter(
        (v) => v.impact === "critical" || v.impact === "serious"
      );
      expect(blocking, `axe violations on ${url}`).toEqual([]);
    });
  }

  test("9. uses gentle 14s spin under prefers-reduced-motion: reduce, pauses on toggle, and still floats hovered spines", async ({
    browser,
  }) => {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto("/");

    const galleta = page.locator("#station-turntable-disc .vinyl-galleta");
    const dur = await galleta.evaluate((el) => getComputedStyle(el).animationDuration);
    expect(dur).toBe("14s");

    const votify = page.locator('[data-crate-record][data-slug="votify"]');
    const restVotifyBox = await votify.locator(".shelf-spine").boundingBox();
    expect(restVotifyBox).not.toBeNull();
    await votify.hover();
    await page.waitForTimeout(350);
    const hoverVotifyBox = await votify.locator(".shelf-spine").boundingBox();
    expect(hoverVotifyBox).not.toBeNull();
    expect(hoverVotifyBox!.y).toBeLessThan(restVotifyBox!.y - 20);

    await page.locator('[data-spin-toggle="station-turntable-disc"]').click();
    const animPaused = await galleta.evaluate((el) => getComputedStyle(el).animationName);
    expect(animPaused).toBe("none");

    await context.close();
  });

  test("10. BiciCampus 10\" black single keeps circular disc, renders Side B diagram, and fits 720p specs", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 920 });
    await page.goto("/proyecto/bicicampus/");

    await expect(page.locator("h1")).toHaveText("BiciCampus");
    const panel = page.locator('[data-sleeve-panel="bicicampus"]');
    await expect(panel.locator(".sleeve-toolbar__cat")).toContainText('10" Single · 45 RPM');
    await expect(panel.locator(".sleeve-extracted-disc [data-disc]")).toHaveAttribute(
      "data-edition",
      "standard"
    );

    // Emerging vinyl disc must stay strictly circular (never stretched into an oval)
    const discBox = await panel.locator(".sleeve-extracted-disc").boundingBox();
    expect(discBox).not.toBeNull();
    expect(Math.abs(discBox!.width - discBox!.height)).toBeLessThanOrEqual(2);

    // Side B: uploaded architecture diagram + caption
    await panel.locator('.view-switcher [data-view-tab="b"]').click();
    await expect(panel).toHaveAttribute("data-view", "b");
    const diagramImg = panel.locator('[data-face="b"] .record-gallery__item img');
    await expect(diagramImg).toBeVisible();
    await expect(diagramImg).toHaveAttribute(
      "src",
      "/projects/bicicampus/ciclo-diagram-es.svg"
    );
    const naturalWidth = await diagramImg.evaluate((el: HTMLImageElement) => el.naturalWidth);
    expect(naturalWidth).toBeGreaterThan(0);
    await expect(panel.locator('[data-face="b"] .record-video-caption')).toBeVisible();

    // Side B -> Technical Specs (720p non-overflow check)
    await page.setViewportSize({ width: 1280, height: 720 });
    await panel.locator('.view-switcher [data-view-tab="label"]').click();
    await expect(panel).toHaveAttribute("data-view", "label");
    await page.waitForTimeout(560);
    const galletaMetrics = await panel.locator(".label-zoom-galleta").evaluate((el) => ({
      overflowY: getComputedStyle(el).overflowY,
      scrollHeight: el.scrollHeight,
      clientHeight: el.clientHeight,
    }));
    expect(galletaMetrics.overflowY).toBe("hidden");
    expect(galletaMetrics.scrollHeight).toBeLessThanOrEqual(galletaMetrics.clientHeight + 2);
    expect(await page.locator("body").innerText()).not.toMatch(/galleta/i);
  });

  test("11. Hardening: 200% mobile text zoom has zero overflow, clipboard failure shows recovery, and offline video shows alert", async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: { width: 375, height: 812 },
    });
    const page = await context.newPage();

    // 1. 200% root font scaling on home and record page
    for (const url of ["/", "/proyecto/bicicampus/"]) {
      await page.goto(url);
      await page.evaluate(() => {
        document.documentElement.style.fontSize = "200%";
      });
      await page.waitForTimeout(150);
      const docWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(docWidth, `200% zoom overflow on ${url}`).toBeLessThanOrEqual(375);
    }

    // 2. Concurrent rapid clicks + rejected Clipboard API -> visible error recovery message
    await page.goto("/");
    await page.evaluate(() => {
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: {
          writeText: () => Promise.reject(new Error("Permission denied")),
        },
      });
    });
    const copyBtn = page.locator("[data-copy-email]");
    await copyBtn.click();
    await copyBtn.click();
    await copyBtn.click();
    const copyStatus = page.locator("[data-copy-status]");
    await expect(copyStatus).toBeVisible();
    await expect(copyStatus).toHaveAttribute("data-state", "error");

    // 3. Offline/aborted demo video -> visible alert fallback
    await page.route("**/projects/optiquery-linter/demo.*", (route) => route.abort());
    await page.goto("/proyecto/optiquery-linter/");
    await page.locator('.view-switcher [data-view-tab="b"]').click();
    await expect(page.locator('[data-face="b"] [data-video-error]')).toBeVisible();

    await context.close();
  });

  test("12. Adaptation: landscape tablet keeps circular disc, touch tap navigates shelf, and print view expands faces", async ({
    browser,
  }) => {
    // 1. Landscape tablet widths (960px & 1024px) keep extracted vinyl disc strictly circular
    const tabletPage = await browser.newPage({ viewport: { width: 960, height: 720 } });
    for (const width of [960, 1024]) {
      await tabletPage.setViewportSize({ width, height: 720 });
      await tabletPage.goto("/proyecto/bicicampus/");
      const discBox = await tabletPage.locator(".sleeve-extracted-disc").boundingBox();
      expect(discBox).not.toBeNull();
      expect(Math.abs(discBox!.width - discBox!.height)).toBeLessThanOrEqual(2);
    }
    await tabletPage.close();

    // 2. Touch context at 390x844: horizontal rack strip allows touch scroll and tap opens record cleanly
    const touchCtx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
    });
    const touchPage = await touchCtx.newPage();
    await touchPage.goto("/");
    await expect(touchPage.locator(".vinyl-rack__mobile-hint")).toBeVisible();
    await touchPage.locator('[data-open-record-direct="bicicampus"]').tap();
    await expect(touchPage).toHaveURL(/\/proyecto\/bicicampus\/?$/);
    const touchOverflow = await touchPage.evaluate(() => document.documentElement.scrollWidth);
    expect(touchOverflow).toBeLessThanOrEqual(390);
    await touchCtx.close();

    // 3. Print stylesheet: hides interactive chrome and expands Side A, Side B & Technical Specs
    const printPage = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    await printPage.goto("/");
    await printPage.emulateMedia({ media: "print" });
    await expect(printPage.locator(".site-header")).toBeHidden();
    await expect(printPage.locator("#upv-coursework-panel")).toBeVisible();

    await printPage.goto("/proyecto/bicicampus/");
    await printPage.emulateMedia({ media: "print" });
    await expect(printPage.locator('[data-face="a"]')).toBeVisible();
    await expect(printPage.locator('[data-face="b"]')).toBeVisible();
    await expect(printPage.locator("[data-label-zoom]")).toBeVisible();
    await printPage.close();
  });
});
