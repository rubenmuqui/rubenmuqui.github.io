import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";

const siteUrl =
  (process.env.SITE_URL ?? "").trim().replace(/\/+$/, "") ||
  "https://rubenmuqui.github.io";

export default defineConfig({
  site: siteUrl,
  base: "/",
  output: "static",
  integrations: [mdx()],
  i18n: {
    locales: ["es", "en"],
    defaultLocale: "es",
    routing: {
      prefixDefaultLocale: false,
    },
  },
  build: {
    inlineStylesheets: "auto",
  },
});
