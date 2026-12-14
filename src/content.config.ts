import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { projectFrontmatterSchema } from "./lib/project-schema";

const projectsEs = defineCollection({
  loader: glob({ pattern: "**/*.mdx", base: "./src/content/projects/es" }),
  schema: projectFrontmatterSchema,
});

const projectsEn = defineCollection({
  loader: glob({ pattern: "**/*.mdx", base: "./src/content/projects/en" }),
  schema: projectFrontmatterSchema,
});

export const collections = {
  "projects-es": projectsEs,
  "projects-en": projectsEn,
};
