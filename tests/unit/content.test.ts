import { describe, expect, it } from "vitest";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import YAML from "yaml";
import {
  ART_KEYS,
  MAX_SPECIAL_EDITIONS,
  projectFrontmatterSchema,
  type ProjectFrontmatter,
} from "@/lib/project-schema";
import {
  getContrastRatio,
  SPINE_INK_HEX,
  WCAG_AA_NORMAL_TEXT,
} from "@/lib/contrast";

const CONTENT_ROOT = resolve(process.cwd(), "src/content/projects");

function loadLocaleProjects(locale: "es" | "en") {
  const dir = join(CONTENT_ROOT, locale);
  const files = readdirSync(dir)
    .filter((file) => file.endsWith(".mdx"))
    .sort();

  return files.map((file) => {
    const raw = readFileSync(join(dir, file), "utf8").replace(/\r\n/g, "\n");
    const match = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
    if (!match) {
      throw new Error(`Missing YAML frontmatter in ${locale}/${file}`);
    }
    const frontmatter = YAML.parse(match[1]) as unknown;
    const body = match[2];
    const slug = file.replace(/\.mdx$/, "");
    return { slug, file, frontmatter, body };
  });
}

describe("Project MDX Content Collections", () => {
  const esProjects = loadLocaleProjects("es");
  const enProjects = loadLocaleProjects("en");

  it("has identical project slugs in ES and EN", () => {
    expect(esProjects.length).toBe(5);
    expect(esProjects.map((p) => p.slug)).toEqual(enProjects.map((p) => p.slug));
  });

  for (const [locale, items] of [
    ["es", esProjects],
    ["en", enProjects],
  ] as const) {
    describe(`locale: ${locale}`, () => {
      it("validates every MDX file against the Zod schema", () => {
        for (const item of items) {
          const parsed = projectFrontmatterSchema.safeParse(item.frontmatter);
          if (!parsed.success) {
            throw new Error(
              `Invalid frontmatter in ${locale}/${item.file}: ${parsed.error.message}`
            );
          }
          expect(ART_KEYS).toContain(parsed.data.art);
        }
      });

      it("uses unique catalog IDs (RMQ-###) and orders", () => {
        const parsed = items.map((i) =>
          projectFrontmatterSchema.parse(i.frontmatter)
        );
        const cats = new Set(parsed.map((p) => p.cat));
        const orders = new Set(parsed.map((p) => p.order));
        expect(cats.size).toBe(parsed.length);
        expect(orders.size).toBe(parsed.length);
      });

      it("has exactly one project with nowPlaying: true", () => {
        const parsed = items.map((i) =>
          projectFrontmatterSchema.parse(i.frontmatter)
        );
        const playing = parsed.filter((p) => p.nowPlaying);
        expect(playing).toHaveLength(1);
      });

      it("enforces special edition cap (<= MAX_SPECIAL_EDITIONS)", () => {
        const parsed = items.map((i) =>
          projectFrontmatterSchema.parse(i.frontmatter)
        );
        const specials = parsed.filter((p) => p.edition.type === "special");
        expect(specials.length).toBeLessThanOrEqual(MAX_SPECIAL_EDITIONS);
      });

      it("provides 2-3 highlights and bilingual gallery alt text when present", () => {
        for (const item of items) {
          const data = projectFrontmatterSchema.parse(item.frontmatter);
          expect(data.highlights.length).toBeGreaterThanOrEqual(2);
          expect(data.highlights.length).toBeLessThanOrEqual(3);
          for (const g of data.gallery) {
            expect(g.alt.es.trim().length).toBeGreaterThan(0);
            expect(g.alt.en.trim().length).toBeGreaterThan(0);
          }
        }
      });

      it("resolves every configured local brand and demo asset under public/", () => {
        const publicRoot = resolve(process.cwd(), "public");
        const checkLocalAsset = (assetPath: string | undefined) => {
          if (!assetPath || !assetPath.startsWith("/")) return;
          const resolved = join(publicRoot, assetPath.slice(1));
          expect(existsSync(resolved), `Missing asset under public/: ${assetPath}`).toBe(
            true
          );
        };

        for (const item of items) {
          const data = projectFrontmatterSchema.parse(item.frontmatter);
          checkLocalAsset(data.brand?.coverImage);
          checkLocalAsset(data.brand?.mark);
          checkLocalAsset(data.brand?.wordmark);
          checkLocalAsset(data.demoVideo?.src);
          checkLocalAsset(data.demoVideo?.webm);
          checkLocalAsset(data.demoVideo?.poster);
          checkLocalAsset(data.demoVideo?.captions?.es);
          checkLocalAsset(data.demoVideo?.captions?.en);
          for (const g of data.gallery) {
            checkLocalAsset(g.src);
          }
        }
      });

      it("meets WCAG AA contrast (>= 4.5:1) between every spine and --spine-ink", () => {
        for (const item of items) {
          const data: ProjectFrontmatter = projectFrontmatterSchema.parse(
            item.frontmatter
          );
          const ratio = getContrastRatio(data.spine, SPINE_INK_HEX);
          expect(
            ratio,
            `${locale}/${item.file} spine ${data.spine} contrast ${ratio.toFixed(2)} < ${WCAG_AA_NORMAL_TEXT}`
          ).toBeGreaterThanOrEqual(WCAG_AA_NORMAL_TEXT);
        }
      });

      it("contains non-empty Side A prose and either Side B prose or a demoVideo", () => {
        for (const item of items) {
          const data = projectFrontmatterSchema.parse(item.frontmatter);
          expect(item.body).toMatch(/##\s+(?:Cara A|Side A)/i);
          const hasSideB = /##\s+(?:Cara B|Side B)\s*\n+\S/i.test(item.body);
          expect(hasSideB || Boolean(data.demoVideo)).toBe(true);
        }
      });
    });
  }

  it("accepts a valid special edition fixture and rejects invalid vinyl finishes", () => {
    const base = { ...(esProjects[0].frontmatter as Record<string, unknown>) };
    const validSpecial = projectFrontmatterSchema.safeParse({
      ...base,
      edition: {
        type: "special",
        vinyl: "marbled",
        colors: ["#1E4D3F", "#E29B4B"],
        obi: { es: "Edición TFG · Mención", en: "Thesis Special Pressing" },
        pressingNotes: [
          { k: { es: "Tutor", en: "Advisor" }, v: "UPV DSIC" },
        ],
      },
    });
    expect(validSpecial.success).toBe(true);

    const badSpecial = projectFrontmatterSchema.safeParse({
      ...base,
      edition: {
        type: "special",
        vinyl: "holographic",
        colors: ["#1E4D3F", "#E29B4B", "#8E2934", "#7B4B16"],
        obi: { es: "Edición", en: "Edition" },
      },
    });
    expect(badSpecial.success).toBe(false);
  });
});
