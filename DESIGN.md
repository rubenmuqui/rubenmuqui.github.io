# Design System — rubenmuqui.github.io (Listening Station)

## 1. Visual World & Mode

- **Surface mode**: **Experience** — the portfolio is presented as a tactile Listening Station dark room (`--room: #0f0e0d`) illuminated by a warm listening lamp (`--accent: #e29b4b`, `--brass: #c9a165`) over a 3-bay Mid-Century Walnut Collector's Shelf (`--walnut-light` through `--walnut-deep`) and direct-on-canvas Turntable.
- **Edition discipline**: Standard pressings use classic black grooved vinyl (`edition.type === "standard"`). Flagship pressings (`edition.type === "special"`, capped at `MAX_SPECIAL_EDITIONS = 2` per locale in `src/lib/project-schema.ts`) unlock colored/translucent/marbled/splatter vinyl, gold hype stickers (`--sticker-gold`), a Japanese-style obi strip, and Gatefold pressing notes.
- **Zero client UI frameworks**: Pure Astro 5 static components (`output: "static"`), layered CSS, and lightweight vanilla TypeScript controllers (`< 30 KB` gzip total client JS).
- **Bilingual parity**: Every visible label, slug, and metadata field keeps exact 1:1 structural parity across Spanish (default `/`, `/proyecto/{slug}/`) and English (`/en/`, `/en/project/{slug}/`).

---

## 2. CSS Cascade & Stylesheet Architecture

Styles are imported in deterministic cascade order inside `src/layouts/BaseLayout.astro`:

1. `src/styles/tokens.css` — declares `@layer reset, tokens, base, layout, components, utilities;` and defines all semantic design tokens in `:root`.
2. `src/styles/base.css` — cross-document `@view-transition`, `@layer reset`, shared `@layer base` typography/primitives, `@layer layout` containers/sections, `@layer utilities` (`visually-hidden`, `skip-link`), `@media (forced-colors: active)`, and `@media print`.
3. `src/styles/record.css` — `.vinyl-disc`, grooved finishes, `.vinyl-galleta` label/spindle, obi strip, hype sticker (`@layer components`).
4. `src/styles/station.css` — Turntable, tonearm, Liner Notes panel, 3-bay walnut shelf, 2D LP spines, and `.shelf-index` (`@layer components`).
5. `src/styles/record-page.css` — Sleeve toolbar, extracted spinning disc, 3D-flippable Side A/B jacket, macro center-label Technical Specs zoom stage, and prev/next pager (`@layer components`).
6. `src/styles/sections.css` — Header, language switch, Notes & Ubuntu Home Server studio insert, Discography timeline, Back Cover contact/barcode matrix, footer, and 404 layout (`@layer components`).

Overrides stay clean without `!important` battles because domain-specific styles in `@layer components` naturally take precedence over shared primitives in `@layer base`.

---

## 3. Design Tokens (`src/styles/tokens.css`)

### Surface, Palette & Material Colors
| Token | Value | Role |
|---|---|---|
| `--room` | `#0f0e0d` | Primary dark listening-room canvas |
| `--room-top` | `#151311` | Top ambient spotlight gradient stop |
| `--room-deep` | `#0b0a09` | Lower ambient gradient stop |
| `--surface` | `#181513` | Raised surface panels, jackets, insert cards |
| `--surface-raised` | `#211d1a` | Hover background for inactive view switcher tabs |
| `--media-bg` | `#090b0f` | Video and diagram frame backdrop |
| `--plaque-bg` | `#140f0b` | Walnut cabinet brass plaque recessed background |
| `--ink` | `#f2ece1` | Primary warm cream heading/emphasis foreground |
| `--ink-soft` | `#d5cdc0` | Long-form dark-surface reading prose (`#2e2924` in `@media print`) |
| `--spine-ink` | `#fbf7ee` | High-contrast ink on colored LP spines & center labels (`>= 4.5:1` WCAG AA) |
| `--muted` | `#aca192` | Secondary copy, metadata, nav links (`>= 4.5:1` on `--room` and `--surface`) |
| `--rule` | `#2f2822` | Structural 1px borders and section dividers |
| `--accent` | `#e29b4b` | Listening lamp amber accent, primary CTAs, focus rings, active indicators |
| `--accent-soft` | `color-mix(in oklab, var(--accent) 16%, transparent)` | Soft amber tint |
| `--record-color` | Per-project `spine` hex (`#8E2934`, `#0B3B49`, `#1E4D3F`, `#7B4B16`, `#2E3566`) | Intentionally themes each record page's 16% ambient radial backdrop (`record-page.css`) and 3-band center label (`--galleta-bg` in `record.css`), all verified `>= 4.5:1` with `--spine-ink` |
| `--brass` | `#c9a165` | Tonearm hardware, cabinet plaque, studio insert border tint |
| `--walnut-light` .. `--walnut-deep` | `#6e4e38`, `#473022`, `#3d281b`, `#281a12`, `#170f0a` | Horizontal-grain collector shelf planks and cabinet interior |
| `--vinyl` | `#0a0a0a` | Classic black vinyl base |
| `--label-paper` / `--label-ink` | `#f2ead9` / `#16110e` | Cream upper band of the vinyl center label and high-contrast ink |
| `--barcode-paper` | `#ece4d5` | Back-cover EAN/catalog barcode sticker background |
| `--sticker-gold` / `--sticker-ink` | `#e8c25a` / `#14110e` | Special-edition hype sticker and gatefold pressing-note keys |

### Typography, Role Scale & Metric-Adjusted Fallbacks
Font families use self-hosted `@fontsource/*` Latin WOFF2 files (with `font-synthesis: none` on `html` and `latin-400` preloads for Instrument Serif and Inter) paired with metric-matched fallback `@font-face` declarations (`Instrument Serif Fallback` normal + italic `size-adjust: 82%`, `Inter Fallback` `size-adjust: 107%`, and Consolas-only `JetBrains Mono Fallback` `size-adjust: 108%`) to prevent CLS and avoid oversized Courier New or oblique synthesis during swap:

- **Loaded cuts (`src/layouts/BaseLayout.astro`)**: `Instrument Serif` (`400`, `400-italic`), `Inter` (`400`, `500`), `JetBrains Mono` (`400`, `500`, `600`).
- `--font-serif`: `"Instrument Serif", "Instrument Serif Fallback", Georgia, "Times New Roman", serif` — editorial display headings and italicized `.kicker` / `.sleeve-role` accents.
- `--font-sans`: `"Inter", "Inter Fallback", system-ui, -apple-system, sans-serif` — body copy (`--text-body` / `--leading-body`) and uppercase LP spine titles (`500`).
- `--font-mono`: `"JetBrains Mono", "JetBrains Mono Fallback", ui-monospace, SFMono-Regular, monospace` — catalog numbers (`RMQ-###`), RPM badges, `.tech-chip` tags, `.spec-list` keys, subtle/active controls (`500`/`600`), and tabular numerals.

**Semantic Type Scale & Leading Tokens (`src/styles/tokens.css`)**:
- Display & section headings (`text-wrap: balance`): `--text-display` (`clamp(2.35rem, 1.65rem + 2.5vw, 3.75rem)` / `--leading-display: 1.04`), `--text-record-title` (`clamp(2.1rem, 1.6rem + 1.75vw, 3.1rem)`), `--text-section` (`clamp(1.85rem, 1.4rem + 1.55vw, 2.75rem)` / `--leading-heading: 1.12`), `--text-title` (`clamp(1.65rem, 1.35rem + 1.05vw, 2.3rem)`), `--text-card` (`1.4rem`).
- Editorial italic accents: `--text-kicker` (`1.18rem`), `--text-kicker-sm` (`1.05rem`).
- Body, UI & metadata: `--text-body` (`1rem` / `--leading-body: 1.62`), `--text-body-sm` (`0.92rem` / `--leading-compact: 1.48`), `--text-ui` (`0.88rem`), `--text-meta` (`0.78rem`), `--text-micro` (`0.7rem`).

### Measure, Spacing & Radii
- `--container-max`: `72rem` · `--prose-max`: `64ch`
- `--gutter`: `clamp(1.25rem, 3vw, 2.5rem)` · `--section-space`: `clamp(3.75rem, 6.5vw, 6rem)`
- `--radius-xs`: `3px` (chips, inline code, subtle badges, zoom cue, cabinet plaque, barcode, hype sticker)
- `--radius-sm`: `4px` (buttons, skip link, cover frame, primary nav links, language & view switchers)
- `--radius-md`: `6px` (`.surface-panel`, cabinet frame, video/diagram frames, placeholder stage)
- `--radius-lg`: `8px` (`.sleeve-face` flip cards, mobile Technical Specs card)
- `--radius-pill`: `999px` (`.vinyl-disc`, platters, spindles, `.status-dot`, `.zoom-link` pills)

### Motion, Interactive Sizing & Materials
- `--ease-mechanical`: `cubic-bezier(0.22, 1, 0.36, 1)` — tonearm pivot drop, sleeve 3D flip, spine lift, label zoom.
- `--duration-fast`: `150ms` · `--duration-base`: `260ms` · `--duration-slow`: `520ms`
- `--touch-min`: `2.75rem` (44px accessible touch target floor) · `--control-sm`: `2.25rem` (desktop subtle controls, expanded to `--touch-min` on `max-width: 720px` or `pointer: coarse`).
- `--rule-dotted`: `color-mix(in oklab, var(--muted) 32%, transparent)`
- `--shadow-card`: `0 26px 52px -24px rgba(0, 0, 0, 0.9)`
- `--spindle-metal`: `radial-gradient(circle at 35% 30%, #e7e1d7 0%, #6d655b 60%, #1c1815 100%)`
- **Tactile LP spines (`.shelf-spine`)**: Intentionally razor-thin 2D vertical spines (`16px` gatefold / `13px` LP / `11px` single) with uppercased catalog markings flushed horizontally by geometry (`cramped-padding` exemption); full readable titles and actions always sit directly below in the 5-column `.shelf-index` catalog strip.
- **Physical vinyl & cabinet gradients**: Concentric micro-groove `repeating-radial-gradient` (`record.css`), strobe platter dots `repeating-conic-gradient`, wood grain / adjacent mobile filler sleeves `repeating-linear-gradient` (`station.css`) represent physical pressing & cabinetry materials (`repeating-stripes-gradient` advisory exemption).

---

## 4. Shared CSS Primitives (`src/styles/base.css`)

Only patterns shared across 3+ places with matching intent live in `@layer base`:

- **Buttons & CTA row**: `.cta-row`, `.btn`, `.btn--primary` (amber fill, dark room ink), `.btn--ghost` (surface fill, 1px `--rule`), `.btn--subtle` (monospace compact control, `--control-sm` -> `--touch-min` on touch/mobile).
- **Surface container**: `.surface-panel` (`border: 1px solid var(--rule); border-radius: var(--radius-md); background-color: var(--surface);`) — composed onto `.studio-insert`, `.coursework-panel`, `.contact-card`, `.sleeve-toolbar`, `.sleeve-face`, and `.record-pager__link`. Domain classes retain their selectors so `@media print`, `<noscript>`, and JS controllers continue to target them cleanly.
- **Tag chips**: `.chip-list` + `.tech-chip` — wraps monospace tag pills in Listening Station liner notes, Notes stack groups, and Record Page Side A.
- **Key/Value Specification Rows**: `.spec-list` + `.spec-list__row` — responsive 2-column `<dl>` (`<dt>` monospace key / `<dd>` value) collapsing to 1 column at `<= 480px`. Configured via CSS custom properties on domain containers:
  - `--spec-key-width` (default `6.8rem`, `10rem` on `.record-gatefold__list`)
  - `--spec-row-pad` (default `0.65rem`, `0.55rem` on `.record-gatefold__list`)
  - `--spec-font-size` (default `var(--text-ui)`, `var(--text-body-sm)` on `.record-gatefold__list`)
  - `--spec-key-color` (default `var(--muted)`, `var(--sticker-gold)` on `.record-gatefold__list`)
- **Status Indicator Dot**: `.status-dot` (`border-radius: var(--radius-pill); background-color: var(--accent); flex-shrink: 0;`) — shared base for `.brand-dot`, `.turntable-led`, and `.wall-record__platter-dot`.
- **Editorial Typography**: `.heading-hero`, `.heading-section`, `.kicker`, `.kicker--compact`, `.prose`, `.prose--body`, `.prose--muted`, `.mono-cat`, `.inline-code`.

---

## 5. Reusable Astro UI Components (`src/components/ui/`)

New generic UI primitives live in `src/components/ui/` with strict TypeScript `Props` and zero client runtime JS:

| Component | File | Purpose & Reused By |
|---|---|---|
| `<TagList>` | `src/components/ui/TagList.astro` | Renders `<ul class:list={["chip-list", className]} role="list">` of `.tech-chip` items (`items: readonly string[]`, extends `HTMLAttributes<"ul">`). Used by `LinerNotesPanel.astro`, `NotesAndStudio.astro`, `RecordPage.astro`. |
| `<ExternalLink>` | `src/components/ui/ExternalLink.astro` | Safe `target="_blank" rel="noopener noreferrer"` anchor with optional `" ↗"` indicator (`href`, `variant?: "primary" \| "ghost" \| "zoom-primary" \| "zoom"`, `showArrow?: boolean`, omits `href`/`target`/`rel` from `HTMLAttributes<"a">`). Used by `BackCover.astro` and `ProjectLinks.astro`. |
| `<ProjectLinks>` | `src/components/ui/ProjectLinks.astro` | Renders repository/demo link pairs either as primary/ghost buttons (`appearance="buttons"`, showing `labels.noPublicLinks` when both are empty) or circular label zoom pills (`appearance="pills"`) with `<slot />` for secondary actions. Used 3 times inside `RecordPage.astro` (Side A footer, Side B footer, Technical Specs zoom). |

### Usage Example
```astro
---
import ExternalLink from "@/components/ui/ExternalLink.astro";
import ProjectLinks from "@/components/ui/ProjectLinks.astro";
import TagList from "@/components/ui/TagList.astro";
---

<TagList items={project.data.tags} class="liner-panel__tags" data-station-tags />

<ProjectLinks
  links={project.data.links}
  labels={{
    repo: dict.record.repoLink,
    demo: dict.record.demoLink,
    noPublicLinks: dict.record.noPublicLinks,
  }}
/>

<ExternalLink href={GITHUB_URL} variant="ghost">GitHub</ExternalLink>
```

---

## 6. Accessibility, Motion & Print Guarantees

- **WCAG AA contrast**: Enforced programmatically in `tests/unit/content.test.ts` (`getContrastRatio(spine, SPINE_INK_HEX) >= 4.5`) and verified at runtime across all 8 ES/EN routes via `@axe-core/playwright`.
- **Keyboard & Focus**: Arrow navigation (`←`/`→`/`Home`/`End`) across `[data-crate-record]` shelf spines and `.view-switcher` tabs; flipping sleeves via footer buttons transfers focus cleanly (`to-b`, `to-label`, `to-a`) while toggling `inert` on inactive faces.
- **Pause/Resume controls**: Visible toggle buttons operate on `.vinyl-disc[data-spinning]` without `aria-pressed` (label dynamically swaps between Pause and Resume). Under `prefers-reduced-motion: reduce`, disc rotation slows (`14s` / `10s`) and shelf spine hover float switches to `.shelf-float-gentle`.
- **`<noscript>` & `@media print`**: CSS fallbacks reveal `.coursework-panel[hidden]`, override `content-visibility: auto`, stack Side A / Side B / Technical Specs vertically with hidden interactive toolbars, and expand external URLs in print.
