# ArtofPackaging/dither — project rules

Studio: Art of Packaging (AOFP). Main site packaging.art runs on Webflow and is NOT hosted from this repo. Do not change its DNS records or content.

This repo hosts the Dither playground on GitHub Pages at dither.packaging.art.

## Layout
- GitHub Pages publishes from the `/docs` folder on `main`. Nothing outside `/docs` is served, so this file and README.md stay private.
- `docs/index.html`: the current version of the tool.
- `docs/versions/`: old versions, opened from the version selector in the page.
- `docs/CNAME` contains exactly `dither.packaging.art`. Never delete it.
- `docs/.nojekyll` must exist.

## The page runs in two places
`docs/index.html` is one self-contained HTML file that must work both:
1. as a claude.ai artifact (Claude's artifact runtime), and
2. as a plain static page on GitHub Pages.

It detects at runtime which environment it is in:
- **Downloads:** inside the artifact runtime, use its downloads capability (the artifact viewer blocks `data:` and `blob:` downloads). On GitHub Pages, use `Blob` + `<a download>`.
- **Saved data** (compositions, swatches): inside the artifact runtime, use its db capability. On GitHub Pages, use `localStorage`, wrapped in try/catch.
- **Claude-only UI elements and user/account calls:** hide them, or fall back cleanly outside the runtime.
- No other external requests, except fonts and libraries from public CDNs.

## Artifacts
- Working copy, where features are developed: "Dither playground (working copy)", slug `82a3b9e6-b27c-417d-834a-8ae5a4c952dd`, private.
- Original: "Dither playground (branch B)", slug `06b8241a-1d9c-4fef-a3cf-38d6423d2b12`, public. Republish it only when asked.
- The `<title>` line differs between the artifacts and this repo: the artifact server sets it from the artifact's title. Otherwise `docs/index.html` matches the working copy's `index.html`.

## Versions (always)
- Before overwriting `docs/index.html`, copy the current file to `docs/versions/<label>.html` (labels continue b17, b18, …).
- Add each copy to the `VERSIONS` list in the page, so the version selector shows it.
- Make the same change in the working-copy artifact, so both keep the same versions.
- Never delete old versions.

## Workflow
1. Develop in the working-copy artifact.
2. When a feature is ready, bring the same file into `docs/index.html`, archiving the previous version first.
3. Preview locally with `python3 -m http.server` run in `docs/`. Check every export format.
4. Commit and push to `main`. GitHub Pages updates within about a minute.

## Embed runtime
- The embed's "Minify code" option uses `DM_MIN`, a pre-minified copy of the `dm*` functions stored in `docs/index.html`.
- After changing any `dm*` function, run `npm i --no-save terser && node tools/minify-runtime.mjs`. If skipped, the export falls back to the readable source of the changed functions: larger, not broken.

## Limits
- Published site: 1 GB hard limit.
- Bandwidth: 100 GB per month, soft limit.
- Builds: 10 per hour, soft limit.
- No server code, no 301 redirects, no custom headers.

## Manual steps
These are left to a person; report them, do not attempt them:
- DNS records.
- Domain verification on GitHub.
- GitHub account or repository settings, including turning on Pages.
- Signing in.
