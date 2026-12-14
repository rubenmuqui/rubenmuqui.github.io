# Rubén Muñoz Quirós — Portfolio (*Listening Station*)

Bilingual (**ES / EN**) personal software engineering portfolio built with **Astro 5**, **TypeScript**, **plain CSS** (`@layer` + custom properties), and **MDX Content Collections (Zod)**, presenting each project as a physical vinyl record at a Listening Station.

## Architecture Highlights

- **100% Static Output (`https://rubenmuqui.github.io`)**: zero client-side UI frameworks, minimal Vanilla TypeScript controller (`< 8 KB` gzip), self-hosted Latin `.woff2` fonts (`Instrument Serif`, `Inter`, `JetBrains Mono`), and inline SVG covers.
- **Progressive Enhancement & View Transitions**: every record on the wall is a real `<a href="/proyecto/{slug}/">` / `<a href="/en/project/{slug}/">` link. Selecting an inactive record cues it onto the turntable platter and updates the liner notes panel; selecting the active record (or clicking **Open record**) navigates to the full unfolded record page with native cross-document View Transitions (`@view-transition`). Deep-links work with JavaScript disabled.
- **Classic & Special Edition Pressings**: standard projects press on classic black grooved vinyl with colored center labels; flagship pressings (`edition.type: "special"`) unlock colored/marbled/splatter vinyl, an obi strip, gold hype sticker, and Gatefold pressing notes.
- **Adding a New Project**: add matching `.mdx` files in `src/content/projects/es/` and `src/content/projects/en/`, register its cover key in `src/lib/project-schema.ts` and `src/components/CoverArt.astro`, and run `pnpm test`.

## Scripts

```bash
pnpm dev        # Local Astro dev server
pnpm check      # Astro + TypeScript diagnostics
pnpm test       # Vitest unit tests (Zod schema, WCAG contrast, i18n parity, nowPlaying)
pnpm build      # Static production build into dist/
pnpm test:e2e   # Playwright E2E + @axe-core/playwright against astro preview
```

## Custom Domain (is-a.dev — Staged)

Cutover artifacts for `rubenmq.is-a.dev` on GitHub Pages are staged (not yet active) in [`docs/is-a-dev/README.md`](./docs/is-a-dev/README.md) and [`docs/is-a-dev/rubenmq.json`](./docs/is-a-dev/rubenmq.json).
