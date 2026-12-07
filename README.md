# Historic Discrimination of South Asian Canadians in Vancouver, BC

A SACDA exhibit: a timeline of the City of Vancouver's past decisions and actions
that discriminated against South Asian Canadian communities, made for the City of
Vancouver's HDSA project. It is shown on an Exhibit page of the SACDA site through
the `embedded_exhibits` module, and was started from
[exhibit-template](https://github.com/south-asian-canadian-digital-archive/exhibit-template).

## How it works

- `src/pages/index.svelte` is the only page: hero, about text, acknowledgements and
  the timeline.
- **Timeline content comes from a published Google Sheet** (TimelineJS sheet format;
  URL in `src/lib/sheet.ts`). The browser loads it when the page opens, so editing the
  sheet changes the timeline without a rebuild.
- The sheet's `Group` column is the section (1. Discriminatory Legislation,
  2. Racist Incidents, 3. Erasure & Displacement, 4. Human Rights Violations).
  Subsections are a `<span class="hdsa-sub" data-section="N" data-subsection="…">`
  in the Text column. Section names and colours are in `src/lib/hdsa.ts`.
- Media are Google Drive files (images as `lh3.googleusercontent.com/d/<id>`, PDFs as
  Drive preview iframes). The Drive folder must stay shared as "anyone with the link".
- The player is the `sacda` branch of the organisation's
  [timeline-ng](https://github.com/south-asian-canadian-digital-archive/timeline-ng)
  fork, vendored as a git submodule in `vendor/timeline-ng` and aliased in
  `vite.config.js`.
- Link previews: at build time `scripts/links.js` reads the sheet, fetches each linked
  page's Open Graph data and writes `dist/links.json`. Entries with a link and no media
  show the preview. **New links in the sheet need a rebuild** (run the *Build exhibit*
  workflow by hand) to get a preview.

## Develop

```bash
git clone --recurse-submodules git@github.com:south-asian-canadian-digital-archive/hdsa-exhibit.git
pnpm install
pnpm dev        # dev server
pnpm check      # type check
pnpm build      # render into dist/
pnpm preview    # serve dist/ the way the site does, on http://localhost:4173/
```

If `vendor/timeline-ng` is empty: `git submodule update --init`.

## Publish

Push to `main`. GitHub Actions builds the exhibit and commits `dist/` to the `build`
branch; the site's webhook deploys it. Never push to `build` by hand. To roll back,
revert on `main` (the site can also switch to an older release with `drush exrb`).

## Later

- Swap the Google Drive media for Islandora media / IIIF URLs once the items are
  ingested into SACDA.
- If the `sacda` player changes land upstream, depend on the released
  `@knight-lab/timeline-ng` instead of the fork.

See `exhibit-template`'s README for the general rules (links, assets, fonts, shadow DOM).
