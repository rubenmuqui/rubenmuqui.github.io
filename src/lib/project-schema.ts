import { z } from "zod";

export const ART_KEYS = [
  "optiquery",
  "booost",
  "votify",
  "mercadito",
  "multiagent",
] as const;

export type ArtKey = (typeof ART_KEYS)[number];

export const VINYL_FORMATS = ["gatefold", "lp", "single"] as const;
export type VinylFormat = (typeof VINYL_FORMATS)[number];

export const VINYL_FINISHES = [
  "solid",
  "translucent",
  "marbled",
  "splatter",
] as const;
export type VinylFinish = (typeof VINYL_FINISHES)[number];

export const PROJECT_STATUSES = [
  "publicado",
  "en curso",
  "propuesta",
] as const;
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export const MAX_SPECIAL_EDITIONS = 2;
export const HEX_COLOR_RE = /^#[0-9A-Fa-f]{6}$/;

export const localizedStringSchema = z.object({
  es: z.string().min(1),
  en: z.string().min(1),
});

export const demoVideoSchema = z.object({
  src: z.string().min(1),
  webm: z.string().min(1).optional(),
  poster: z.string().min(1).optional(),
  orientation: z.enum(["landscape", "portrait"]).default("landscape"),
  captions: localizedStringSchema.optional(),
  caption: localizedStringSchema.optional(),
});

export const brandIdentitySchema = z.object({
  coverImage: z.string().min(1).optional(),
  mark: z.string().min(1).optional(),
  wordmark: z.string().min(1).optional(),
  accent: z
    .string()
    .regex(HEX_COLOR_RE, "El color de acento debe ser hexadecimal (#RRGGBB)")
    .optional(),
});

export const galleryItemSchema = z.object({
  src: z.string().min(1),
  width: z.number().int().positive().optional(),
  height: z.number().int().positive().optional(),
  alt: localizedStringSchema,
  caption: localizedStringSchema.optional(),
});

export const editionSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("standard") }),
  z.object({
    type: z.literal("special"),
    vinyl: z.enum(VINYL_FINISHES),
    colors: z
      .array(
        z
          .string()
          .regex(HEX_COLOR_RE, "El color de vinilo debe ser hexadecimal (#RRGGBB)")
      )
      .min(1)
      .max(3),
    obi: localizedStringSchema,
    pressingNotes: z
      .array(
        z.object({
          k: localizedStringSchema,
          v: z.string().min(1),
        })
      )
      .optional(),
  }),
]);

export type EditionConfig = z.infer<typeof editionSchema>;

export const projectFrontmatterSchema = z.object({
  cat: z
    .string()
    .regex(/^RMQ-\d{3}$/, "El código de catálogo debe seguir el formato RMQ-000"),
  order: z.number().int().positive(),
  name: z.string().min(1),
  year: z.number().int().min(2020).max(2035),
  format: z.enum(VINYL_FORMATS),
  spine: z
    .string()
    .regex(HEX_COLOR_RE, "El color de lomo debe ser hexadecimal (#RRGGBB)"),
  nowPlaying: z.boolean().default(false),
  role: localizedStringSchema,
  summary: localizedStringSchema,
  highlights: z.array(localizedStringSchema).min(2).max(3),
  art: z.enum(ART_KEYS),
  brand: brandIdentitySchema.optional(),
  tags: z.array(z.string().min(1)).min(3).max(8),
  demoVideo: demoVideoSchema.optional(),
  gallery: z.array(galleryItemSchema).default([]),
  edition: editionSchema.default({ type: "standard" }),
  links: z
    .object({
      repo: z.string().url().optional(),
      demo: z.string().url().optional(),
    })
    .default({}),
  tech: z
    .array(
      z.object({
        k: localizedStringSchema,
        v: z.string().min(1),
      })
    )
    .min(2),
  status: z.enum(PROJECT_STATUSES),
});

export type ProjectFrontmatter = z.infer<typeof projectFrontmatterSchema>;
