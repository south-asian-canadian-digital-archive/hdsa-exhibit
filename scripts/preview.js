#!/usr/bin/env node
// Serves dist/ the way the Drupal module does: each page's HTML inside a
// declarative shadow root, placeholders replaced, then the script hydrates it.
// Open http://localhost:4173/ after "pnpm build".
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const DIST = 'dist';
const ASSET_BASE = '/assets-base/';
const PORT = Number(process.env.PORT ?? 4173);
const TEXT = new Set(['.js', '.mjs', '.css', '.html', '.json', '.svg', '.map']);
const TYPES = {
  '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.html': 'text/html',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.map': 'application/json'
};

const fill = (text) => text.replaceAll('/__EXHIBIT_ASSET_BASE__/', ASSET_BASE).replaceAll('__EXHIBIT_PAGE_BASE__', '');

createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    const manifest = JSON.parse(await readFile(join(DIST, 'exhibit.json'), 'utf8'));

    if (url.pathname.startsWith(ASSET_BASE)) {
      const rel = normalize(decodeURIComponent(url.pathname.slice(ASSET_BASE.length)));
      if (rel.startsWith('..')) throw Object.assign(new Error('bad path'), { status: 400 });
      const ext = extname(rel);
      const body = await readFile(join(DIST, rel));
      res.writeHead(200, { 'content-type': TYPES[ext] ?? 'application/octet-stream' });
      return res.end(TEXT.has(ext) ? fill(body.toString()) : body);
    }

    const path = url.pathname.replace(/^\/+|\/+$/g, '');
    const page = manifest.pages.find((p) => p.path === path);
    if (!page) {
      res.writeHead(404, { 'content-type': 'text/plain' });
      return res.end('No such page');
    }
    const fragment = fill(await readFile(join(DIST, page.file), 'utf8'));
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    res.end(`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${page.title} | ${manifest.title}</title>
${page.description ? `<meta name="description" content="${page.description.replaceAll('"', '&quot;')}">` : ''}
${manifest.globalCss ? `<link rel="stylesheet" href="${ASSET_BASE}${manifest.globalCss}">` : ''}
<script type="module" src="${ASSET_BASE}${manifest.entry}"></script>
<style>body{margin:0;font-family:system-ui,sans-serif}.site-chrome{padding:1rem 1.25rem;background:#222;color:#eee}</style>
</head><body>
<div class="site-chrome">Site header</div>
<${manifest.tag} page="${page.path}" page-base=""><template shadowrootmode="open">${fragment}</template></${manifest.tag}>
<div class="site-chrome">Site footer</div>
</body></html>`);
  } catch (e) {
    res.writeHead(e.status ?? (e.code === 'ENOENT' ? 404 : 500), { 'content-type': 'text/plain' });
    res.end(String(e.message));
  }
}).listen(PORT, () => console.log(`Preview on http://localhost:${PORT}/`));
