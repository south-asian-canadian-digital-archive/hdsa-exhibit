#!/usr/bin/env node
// Builds the exhibit into dist/:
//   exhibit.js, chunks/, assets/  the browser code (hydrates the pages)
//   exhibit.css                   all component styles (also inlined per page)
//   pages/<path>.html             each page rendered to HTML at build time
//   exhibit.json                  the manifest the Drupal module reads
import { build } from 'vite';
import { existsSync } from 'node:fs';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import config from '../exhibit.config.js';
import { MANIFEST, RESERVED_TAGS, SCHEMA, TAG_PATTERN } from './rules.js';
import { validate } from './validate.js';

const DIST = 'dist';
const SSR = '.ssr';

if (!TAG_PATTERN.test(config.tag) || RESERVED_TAGS.has(config.tag)) {
  console.error(`exhibit.config.js: "${config.tag}" is not a valid custom element name (lowercase, with a hyphen).`);
  process.exit(1);
}

// 1. Browser bundle.
await build({ logLevel: 'warn' });

// 1b. Link previews for the timeline. A failure only loses the previews.
try {
  const { linkPreviews } = await import('./links.js');
  await writeFile(join(DIST, 'links.json'), JSON.stringify(await linkPreviews()) + '\n');
} catch (e) {
  console.warn(`Link previews skipped: ${e.message}`);
}

// 2. Server bundle, only used here to render the pages.
await build({
  logLevel: 'warn',
  build: {
    ssr: 'src/server.ts',
    outDir: SSR,
    emptyOutDir: true,
    rolldownOptions: { input: 'src/server.ts', output: { entryFileNames: 'server.js', chunkFileNames: '[name]-[hash].js' } }
  }
});

// 3. Render every page. Styles are inlined so a page is fully styled before
// any script or stylesheet request finishes.
const css = existsSync(join(DIST, 'exhibit.css')) ? await readFile(join(DIST, 'exhibit.css'), 'utf8') : '';
const { pages } = await import(pathToFileURL(join(SSR, 'server.js')).href);
const manifestPages = [];
for (const page of pages.sort((a, b) => a.path.localeCompare(b.path))) {
  const file = `pages/${page.path || 'index'}.html`;
  const html = (css ? `<style>${css}</style>\n` : '') + page.render();
  await mkdir(dirname(join(DIST, file)), { recursive: true });
  await writeFile(join(DIST, file), html);
  manifestPages.push({
    path: page.path,
    file,
    title: page.meta.title ?? config.title,
    description: page.meta.description ?? config.description ?? null
  });
}
await rm(SSR, { recursive: true, force: true });

// 4. Manifest.
const globalCss = join(DIST, 'global.css');
const hasFonts = existsSync(globalCss) && /@font-face/.test((await readFile(globalCss, 'utf8')).replace(/\/\*[\s\S]*?\*\//g, ''));
if (!hasFonts) await rm(globalCss, { force: true });
const manifest = {
  schema: SCHEMA,
  tag: config.tag,
  title: config.title,
  description: config.description ?? null,
  entry: 'exhibit.js',
  globalCss: hasFonts ? 'global.css' : null,
  pages: manifestPages,
  source: {
    repository: process.env.GITHUB_REPOSITORY ?? null,
    commit: process.env.GITHUB_SHA ?? null
  },
  builtAt: new Date().toISOString()
};
await writeFile(join(DIST, MANIFEST), JSON.stringify(manifest, null, 2) + '\n');

const errors = await validate(DIST);
if (errors.length) {
  console.error(`Build output is not valid:\n  - ${errors.join('\n  - ')}`);
  process.exit(1);
}
console.log(`Built ${manifestPages.length} page(s) into ${DIST}/: ${manifestPages.map((p) => '/' + p.path).join(', ')}`);
