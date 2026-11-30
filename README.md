# SACDA exhibit template

Start a new exhibit from this repository (**Use this template** on GitHub). An
exhibit built from it shows up inside a page of the SACDA site, below the site's
own header and above its footer, and its text is part of the page's HTML, so
search engines and link previews read it without running any JavaScript.

## How it works

- Each `.svelte` file in `src/pages/` is one page of the exhibit with its own
  URL: `index.svelte` is the first page, `chapter-1.svelte` is
  `<exhibit URL>/chapter-1`, `part-2/maps.svelte` is `<exhibit URL>/part-2/maps`.
- `pnpm build` renders every page to HTML and bundles the code that makes the
  pages interactive. The output goes to `dist/`.
- On every push to `main`, GitHub Actions builds the exhibit and commits
  `dist/` to the `build` branch.
- The site (Drupal module `embedded_exhibits`) is told about the new commit
  by a webhook, downloads it, checks it, and publishes it. It places each page
  in a [declarative shadow root](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/template#shadowrootmode),
  which keeps the exhibit's CSS and the site's CSS apart, then the exhibit's
  script hydrates the page.

## Start a new exhibit

1. Create a repository from this template in the SACDA organisation.
2. In `exhibit.config.js`, set `tag` to a name unique to this exhibit (lowercase,
   with a hyphen, e.g. `sacda-union-zindabad`), and set `title` and `description`.
3. Replace the example pages in `src/pages/`.
4. Push to `main`. Check that the **Build exhibit** action passes.
5. On the site, add the repository to an Exhibit node. The site creates the
   webhook and the branch rules itself.

## Develop

```bash
pnpm install
pnpm dev        # dev server, pages render in the browser (?page=chapter-1)
pnpm check      # type check
pnpm build      # render the pages into dist/
pnpm preview    # serve dist/ the way the site does, on http://localhost:4173/
```

Use `pnpm preview` before you push: it is the closest to the real site.

## Rules

The site decides where the exhibit lives, and the exhibit sits inside a shadow
root. So:

- **Links between pages:** use `href('chapter-1')` from `src/lib/exhibit.ts`.
  Never write `/exhibits/...` URLs.
- **Images and other files:** import them (`import photo from '../assets/photo.jpg'`),
  or put them in `public/` and use `asset('photo.jpg')`. Never write root-absolute
  paths like `/photo.jpg`.
- **Styles:** in `<style>` blocks or `src/styles/shadow.css`. Use `:host` where
  you would use `:root` or `body`. Site styles do not reach the exhibit.
- **Fonts:** `@font-face` does not work inside a shadow root. Put `@font-face`
  rules in `public/global.css` and the font files in `public/fonts/`; the site
  loads that file into the page.
- **Content must exist at build time.** Text that is only fetched in the browser
  (in `onMount` or `$effect`) is not in the HTML, so search engines may not see it.
- **File types:** only web files are allowed in a build (HTML, CSS, JS, JSON,
  images, fonts, audio, video, subtitles, PDF). The site rejects a build with
  anything else.
- `document.querySelector()` cannot see inside the exhibit. Use Svelte's
  `bind:this` to reach your own elements.

## The build branch

`build` holds the output of each build, one commit per push to `main`. Do not
push to it by hand. To roll back, revert the change on `main`; the next build
replaces the published version.
