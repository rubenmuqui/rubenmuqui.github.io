# Integrating `rubenmq.is-a.dev` with GitHub Pages

This repository is staged for `rubenmq.is-a.dev` without switching the active production URL away from `https://rubenmuqui.github.io` yet.

## Staged Files & Behavior

- [`docs/is-a-dev/rubenmq.json`](./rubenmq.json) — Ready-to-submit `is-a-dev/register` manifest (`records.CNAME -> rubenmuqui.github.io`).
- [`astro.config.mjs`](../../astro.config.mjs) — Reads optional `SITE_URL` environment variable, defaulting to `https://rubenmuqui.github.io`.
- [`public/.nojekyll`](../../public/.nojekyll) — Prevents Jekyll processing of `_astro/` assets on GitHub Pages.
- [`.github/workflows/deploy.yml`](../../.github/workflows/deploy.yml) — Passes `vars.SITE_URL` to the Astro build and writes `dist/CNAME` automatically only when `vars.SITE_URL` is configured to a non-`github.io` host.

## Cutover Checklist (When Ready to Integrate)

1. **Confirm GitHub Pages baseline**: Verify the site is live and reachable at `https://rubenmuqui.github.io` before opening the registration PR (required so `is-a.dev` reviewers can inspect the target site).
2. **Submit PR to `is-a-dev/register`**:
   - Fork `https://github.com/is-a-dev/register`.
   - Copy `docs/is-a-dev/rubenmq.json` into `domains/rubenmq.json` in your fork.
   - Open a pull request following the repository template and wait for merge + DNS propagation.
3. **Optional (Recommended): Verify domain at the GitHub account level**:
   - In GitHub **Settings → Pages → Verified domains**, add `rubenmq.is-a.dev` to obtain the `_github-pages-challenge-rubenmuqui` hostname and TXT value.
   - Submit `domains/_github-pages-challenge-rubenmuqui.rubenmq.json` (with `"records": { "TXT": "<value>" }`) via PR to `is-a-dev/register`, then click **Verify** once propagated.
4. **Activate `rubenmq.is-a.dev` in this repository** *(only after the `is-a.dev` CNAME PR is merged)*:
   - In GitHub repository **Settings → Secrets and variables → Actions → Variables**, create `SITE_URL` = `https://rubenmq.is-a.dev`.
   - In **Settings → Pages → Custom domain**, enter `rubenmq.is-a.dev`, save, and check **Enforce HTTPS**.
   - Re-run the `Build, Test & Deploy to GitHub Pages` workflow on `main` so `canonical`, `hreflang`, `og:url`, and `dist/CNAME` are emitted for `https://rubenmq.is-a.dev`.
