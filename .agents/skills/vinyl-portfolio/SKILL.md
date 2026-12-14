---
name: vinyl-portfolio
description: >-
  Use this skill when designing, modifying, adding vinyl projects to, or visually
  auditing Rubén Muñoz Quirós's Astro 5 Listening Station vinyl portfolio
  (rubenmuqui.github.io). Covers MDX project creation, classic vs. special edition
  pressings, vinyl rack floating physics, 3-view Side A/B/Galleta sleeve, WCAG AA
  contrast checks, bilingual ES/EN parity, and real Chrome visual verification.
---

# Vinyl Listening Station Portfolio Workflow

## Adding or Updating a Vinyl Project

1. Create matching MDX files in both `src/content/projects/es/<slug>.mdx` and `src/content/projects/en/<slug>.mdx`.
2. Ensure frontmatter obeys `src/lib/project-schema.ts`:
   - Unique `cat` matching `RMQ-###` and unique `order`.
   - `format`: `gatefold` (12" · 33⅓ RPM), `lp` (12" · 33⅓ RPM), or `single` (10" · 45 RPM, visibly smaller jacket).
   - `spine`: 6-digit hex color with WCAG AA contrast `>= 4.5:1` against `--spine-ink` (`#FBF7EE`).
   - `highlights`: 2–3 concise bilingual bullet strings (`{ es, en }`).
   - `edition`: `{ type: "standard" }` for classic black vinyl, or `{ type: "special", vinyl: "solid" | "translucent" | "marbled" | "splatter", colors: [...], obi: { es, en }, pressingNotes?: [...] }` (maximum 2 special editions per locale).
   - `nowPlaying: true` on **exactly one** project per locale.
   - `art`: registered in `ART_KEYS` (`src/lib/project-schema.ts`) and rendered as inline SVG (`role="img"` + `<title>`) in `src/components/CoverArt.astro`.
3. Keep `## Cara A` / `## Cara B` (ES) and `## Side A` / `## Side B` (EN) concise and distinct.

## Visual Craft & Motion Invariants

- **Listening Station & 3-Cubby Packed 2D Walnut Shelf**: Direct-on-canvas Turntable + Liner Notes panel paired with a pure 2D 3-cubby Mid-Century Walnut Collector's Shelf (`.vinyl-rack__frame` with horizontal-grain `.shelf-plank--top`, `.shelf-plank--ledge`, two `.shelf-divider` partitions on `>= 960px`, and wall-to-wall darkened `3px–6px` filler vinyls with natural leans and crinkled polyethylene outer-sleeve lips flanking the 4 razor-thin sideways `.shelf-spine` project records `16px`/`13px`/`11px` — plus a 4-column `.shelf-index` strip below on `>= 640px` and 1-column stack on `< 640px`, zero CSS 3D perspective/rotation). Clicking any shelf vinyl or `Open record →` link navigates straight to its full project page via cross-document View Transitions (`@view-transition { navigation: auto; }`).
- **Floating hover physics**: Hovering/focusing a shelf spine gently parts neighbors (`±3px`) and floats `.shelf-spine` upward in pure 2D (`>= 25px` standard, `>= 20px` gentle float under `prefers-reduced-motion: reduce`) without covering adjacent records.
- **3-View Sleeve (`Side A` / `Side B` / `Technical Specs`)**: Record pages present a 3D-flippable Side A / Side B sleeve (with flip buttons below each side) and a clickable emerging vinyl disc that zooms into the circular Center Label specs (`inert` applied via JS to inactive views; stacked in `<noscript>`).
- **Keyboard navigation**: Arrow keys (`←`/`→`/`Home`/`End`) move across `[data-crate-record]` items.
- **Stationary specular light**: `.vinyl-galleta` and `.vinyl-disc__spin-grooves` spin continuously (`14s`/`10s` gentle speed under `prefers-reduced-motion: reduce`); the conic light sheen on `.vinyl-disc::after` stays fixed. Every rotating disc requires a visible keyboard-accessible Pause/Resume button without `aria-pressed` (WCAG 2.2.2).
- **Editorial restraint**: Lowercase italic `Instrument Serif` kickers only; body copy max `64ch`.

## Verification & Visual Audit

1. Run unit + type + static build checks:
   ```bash
   pnpm test && pnpm check && pnpm build
   ```
2. Run E2E + `@axe-core/playwright` audit:
   ```bash
   pnpm test:e2e
   ```
3. Capture and inspect desktop, floating rack hover, Side A / Side B / Galleta views, 720p, and mobile screenshots in headless Chrome:
   ```bash
   node .agents/skills/vinyl-portfolio/scripts/visual-audit.mjs ./scratch-shots
   ```
   Open each generated PNG and verify floating lift without clipping, 12" vs 10" scale, Galleta non-overflow, contrast, typography, and absence of horizontal overflow before finishing.
