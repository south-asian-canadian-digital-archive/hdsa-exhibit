// Link previews for timeline entries that have links but no media. Reads the
// sheet, fetches each linked page and keeps its Open Graph title, site name,
// description and image. Pages that cannot be fetched are left out, and the
// timeline shows those entries without a preview.
import { SHEET_URL } from '../src/lib/sheet.ts';

const AGENT = 'Mozilla/5.0 (compatible; exhibit-link-preview)';
const BLOCKED = /not a bot|password protected|just a moment|attention required|access denied|captcha/i;

function decode(s) {
  return s
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&quot;/g, '"')
    .replace(/&#039;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

function meta(html, names) {
  for (const tag of html.match(/<meta\b[^>]*>/gi) ?? []) {
    const key = tag.match(/\b(?:property|name)\s*=\s*["']?([^"'\s>]+)/i)?.[1]?.toLowerCase();
    if (!key || !names.includes(key)) continue;
    const value = tag.match(/\bcontent\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
    const text = value && (value[1] ?? value[2] ?? value[3]);
    if (text) return decode(text);
  }
  return '';
}

async function preview(url) {
  const res = await fetch(url, { headers: { 'user-agent': AGENT, accept: 'text/html' }, redirect: 'follow', signal: AbortSignal.timeout(15000) });
  if (!res.ok) return null;
  const html = (await res.text()).slice(0, 500000);
  const title = meta(html, ['og:title', 'twitter:title']) || decode(html.match(/<title[^>]*>([^<]*)/i)?.[1] ?? '');
  const image = meta(html, ['og:image', 'og:image:url', 'twitter:image', 'twitter:image:src']);
  return {
    title,
    site: meta(html, ['og:site_name']) || new URL(res.url).hostname.replace(/^www\./, ''),
    description: meta(html, ['og:description', 'description', 'twitter:description']),
    image: image ? new URL(image, res.url).href : ''
  };
}

export async function linkPreviews() {
  const csv = await fetch(SHEET_URL.replace(/pubhtml$/, 'pub?output=csv'), { signal: AbortSignal.timeout(30000) }).then((r) => r.text());
  const urls = [...new Set([...csv.matchAll(/href=""?(https?:[^"]+)/g)].map((m) => m[1]))];
  const out = {};
  await Promise.all(
    urls.map(async (url) => {
      try {
        const p = await preview(url);
        if (p?.title && !BLOCKED.test(p.title)) out[url] = p;
      } catch {}
    })
  );
  return out;
}
