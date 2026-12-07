# CLAUDE.md — hdsa-exhibit

The HDSA timeline exhibit ("Historic Discrimination of South Asian Canadians in
Vancouver, BC") for SACDA. Built from `exhibit-template`, shown on the SACDA site by the
`embedded_exhibits` module. Read README.md first; the template's rules (no root-absolute
URLs, `href()`/`asset()`, `:host`, fonts in `public/global.css`) all apply.

## Layout

| Path | What |
|---|---|
| `src/pages/index.svelte` | the single page (hero, about, acknowledgements, timeline) |
| `src/lib/Timeline.svelte` | loads the sheet + `links.json` in `onMount`, section/subsection picker, player |
| `src/lib/hdsa.ts` | sections and colours, sheet → events (subsections, decade-only dates, Drive media fixes, old sacda.ca links) |
| `src/lib/sheet.ts` | the published Google Sheet URL |
| `scripts/links.js` | build-time Open Graph previews → `dist/links.json` |
| `vendor/timeline-ng` | submodule, `sacda` branch of the org's timeline-ng fork (player source) |
| `.handoff/` | gitignored local notes from the original handoff (plan, CSV generator, mockup) |

## Commands

`pnpm install`, `pnpm dev`, `pnpm check`, `pnpm build`, `pnpm preview` (Node 22+, pnpm 10).
Clone with `--recurse-submodules`; CI checks out submodules too.

## Gotchas

- Timeline data is fetched in the browser at runtime from the sheet, so it is not in
  the server-rendered HTML; the hero and about text are.
- `@knight-lab/timeline-ng` is aliased to `vendor/timeline-ng/packages/player/src`;
  `@knight-lab/timeline-ng-core` comes from npm (0.5.0). Player fixes go to the fork's
  `sacda` branch, then bump the submodule here.
- Media are on Google Drive; if previews break, check the folder's sharing first.
- `build` is CI-only. After pushing `main`, check that `origin/build` says
  "Build of <main sha>".
- Open content questions (unmatched scans, unsourced rows) belong to the research team,
  not to code.
- No personal contact details in the repo. Never add AI attribution to commits.
