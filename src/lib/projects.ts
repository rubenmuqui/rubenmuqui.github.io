import { getCollection } from "astro:content";
import type { Locale } from "@/i18n/types";
import type { ProjectFrontmatter } from "./project-schema";

export interface ProjectRecord {
  slug: string;
  data: ProjectFrontmatter;
  sideA: string[];
  sideB: string[];
}

export interface InlineCodeSegment {
  code: boolean;
  value: string;
}

/** Splits inline backtick code spans from prose text for safe AST/template rendering. */
export function parseInlineCode(text: string): InlineCodeSegment[] {
  return text
    .split(/(`[^`]+`)/g)
    .filter(Boolean)
    .map((part) =>
      part.startsWith("`") && part.endsWith("`")
        ? { code: true, value: part.slice(1, -1) }
        : { code: false, value: part }
    );
}

function splitMarkdownSides(body: string): { sideA: string[]; sideB: string[] } {
  const normalized = body.replace(/\r\n/g, "\n").trim();
  const sideAMatch = normalized.match(
    /##\s+(?:Cara A|Side A)\s*\n([\s\S]*?)(?=\n##\s+(?:Cara B|Side B)|$)/i
  );
  const sideBMatch = normalized.match(/##\s+(?:Cara B|Side B)\s*\n([\s\S]*)$/i);

  const toParagraphs = (raw: string | undefined) =>
    (raw ?? "")
      .trim()
      .split(/\n{2,}/)
      .map((p) => p.replace(/\n+/g, " ").trim())
      .filter(Boolean);

  return {
    sideA: toParagraphs(sideAMatch?.[1]),
    sideB: toParagraphs(sideBMatch?.[1]),
  };
}

/** Loads localized projects sorted with Special Editions first, then ascending order. */
export async function getLocalizedProjects(
  locale: Locale
): Promise<ProjectRecord[]> {
  const collectionName = locale === "en" ? "projects-en" : "projects-es";
  const entries = await getCollection(collectionName);

  return entries
    .map((entry) => {
      const slug = entry.id.replace(/\.mdx?$/, "");
      const { sideA, sideB } = splitMarkdownSides(entry.body ?? "");
      return {
        slug,
        data: entry.data,
        sideA,
        sideB,
      };
    })
    .sort((a, b) => {
      const aSpecial = a.data.edition.type === "special" ? 0 : 1;
      const bSpecial = b.data.edition.type === "special" ? 0 : 1;
      if (aSpecial !== bSpecial) return aSpecial - bSpecial;
      return a.data.order - b.data.order;
    });
}

export function getNowPlayingProject(
  projects: ProjectRecord[]
): ProjectRecord {
  const active = projects.find((p) => p.data.nowPlaying);
  if (!active) {
    throw new Error("Expected exactly one project with nowPlaying: true");
  }
  return active;
}
