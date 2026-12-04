# timeline-ng player (vendored)

Source of `@knight-lab/timeline-ng` at tag `player-v0.5.1`
(https://github.com/NUKnightLab/timeline-ng/tree/player-v0.5.1/packages/player/src), MIT licensed (see LICENSE).

Why vendored: the npm build (0.5.1) bundles Svelte's internal runtime because its
Vite config marks only `svelte` and `svelte/internal` as external, not
`svelte/internal/client`. Used inside another Svelte app it fails with
`effect_orphan`. Knight Lab's own example apps alias the package to its
source for the same reason. `vite.config.js` aliases `@knight-lab/timeline-ng`
to `src/index.ts` here.

Local changes:
- `src/styles/base.css` sets its tokens on `:root, :host` instead of `:root`,
  so they apply inside the exhibit's shadow root.
- `src/components/TimeNav.svelte`: `MAX_ROWS` 3 → 13, so the navigator can open
  up to thirteen label rows (the HDSA timeline has many events close together).
- `TimeNav.svelte` / `SlidePlayer.svelte`: new `initialZoom` prop (navigator zoom on
  load, starting at the first event).
- `SlidePlayer.svelte`: new `onslide` callback with the index of the slide on show.
- `SlidePlayer.svelte`: an event may carry a `backdrop` image URL, shown blurred and
  faded behind its slide (`--tl-backdrop-blur`, `--tl-backdrop-opacity`).
- `TimeNav.svelte`: on narrow players the navigator opens to up to three label rows
  (`COMPACT_ROWS`) instead of starting collapsed to the axis.
- `TimeNav.svelte`: labels, dots, span bars and leader lines carry
  `data-id={event.unique_id}`, so an embedder can style marks per event.

Drop this folder and the alias once a fixed release is on npm.
