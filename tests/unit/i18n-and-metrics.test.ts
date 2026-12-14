import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { es } from "@/i18n/es";
import { en } from "@/i18n/en";
import { translateRoute } from "@/i18n/routes";
import { getRecordMetrics } from "@/lib/record-metrics";
import { getContrastRatio, SPINE_INK_HEX } from "@/lib/contrast";

function collectShapeKeys(obj: unknown, prefix = ""): string[] {
  if (Array.isArray(obj)) {
    return [`${prefix}[len=${obj.length}]`];
  }
  if (obj && typeof obj === "object") {
    return Object.keys(obj)
      .sort()
      .flatMap((key) =>
        collectShapeKeys(
          (obj as Record<string, unknown>)[key],
          prefix ? `${prefix}.${key}` : key
        )
      );
  }
  return [prefix];
}

describe("i18n dictionaries & route parity", () => {
  it("keeps exact recursive key and array parity between es.ts and en.ts", () => {
    expect(collectShapeKeys(es)).toEqual(collectShapeKeys(en));
  });

  it("translates home and project routes symmetrically", () => {
    expect(translateRoute("/", "en")).toBe("/en/");
    expect(translateRoute("/en/", "es")).toBe("/");
    expect(translateRoute("/proyecto/optiquery-linter/", "en")).toBe(
      "/en/project/optiquery-linter/"
    );
    expect(translateRoute("/en/project/optiquery-linter/", "es")).toBe(
      "/proyecto/optiquery-linter/"
    );
    expect(translateRoute("/proyecto/bicicampus", "en")).toBe("/en/project/bicicampus/");
    expect(translateRoute("/en/project/bicicampus///", "es")).toBe("/proyecto/bicicampus/");
    expect(translateRoute("/unknown-route", "en")).toBe("/en/");
  });
});

describe("Record metrics & contrast helpers", () => {
  it("derives ordered diameters, scale factors, and RPM by vinyl format", () => {
    const gatefold = getRecordMetrics("gatefold");
    const lp = getRecordMetrics("lp");
    const single = getRecordMetrics("single");

    expect(gatefold.diameterInches).toBe(12);
    expect(lp.diameterInches).toBe(12);
    expect(single.diameterInches).toBe(10);

    expect(gatefold.scaleFactor).toBeGreaterThanOrEqual(lp.scaleFactor);
    expect(lp.scaleFactor).toBeGreaterThan(single.scaleFactor);

    expect(gatefold.rpm).toBe("33⅓");
    expect(lp.rpm).toBe("33⅓");
    expect(single.rpm).toBe("45");

    expect(gatefold.isGatefold).toBe(true);
    expect(lp.isGatefold).toBe(false);
    expect(single.isGatefold).toBe(false);
  });

  it("computes accurate WCAG contrast ratios for surfaces and stickers", () => {
    expect(getContrastRatio("#000000", "#FFFFFF")).toBeCloseTo(21, 1);
    expect(getContrastRatio("#0F0E0D", "#F2ECE1")).toBeGreaterThan(14);
    expect(getContrastRatio("#0F0E0D", "#ACA192")).toBeGreaterThan(4.5);
    expect(getContrastRatio("#E8C25A", "#14110E")).toBeGreaterThan(4.5);
    expect(getContrastRatio("#1E4D3F", SPINE_INK_HEX)).toBeGreaterThan(4.5);
  });
});

describe("Staged is-a.dev manifest", () => {
  it("matches is-a-dev/register schema for rubenmq.is-a.dev on GitHub Pages", () => {
    const manifestPath = path.resolve(process.cwd(), "docs/is-a-dev/rubenmq.json");
    const parsed = JSON.parse(readFileSync(manifestPath, "utf8")) as {
      owner?: { username?: unknown; email?: unknown };
      records?: { CNAME?: unknown };
      [key: string]: unknown;
    };

    expect(Object.keys(parsed).sort()).toEqual(["owner", "records"]);
    expect(parsed.owner?.username).toBe("rubenmuqui");
    expect(typeof parsed.owner?.email).toBe("string");
    expect(parsed.owner?.email).toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
    expect(parsed.records?.CNAME).toBe("rubenmuqui.github.io");
  });
});
