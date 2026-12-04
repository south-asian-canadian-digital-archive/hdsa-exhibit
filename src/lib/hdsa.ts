import type { TLEvent, TLTimeline } from '@knight-lab/timeline-ng-core';
import { asset } from './exhibit';

export { SHEET_URL } from './sheet';

export const SECTIONS = [
  { id: '1', name: 'Discriminatory Legislations', color: '#134959', ink: '#ffffff' },
  { id: '2', name: 'Racist Incidents', color: '#f99d2a', ink: '#414042' },
  { id: '3', name: 'Erasure & Displacement', color: '#11808d', ink: '#ffffff' },
  { id: '4', name: 'Human Rights Violations', color: '#414042', ink: '#ffffff' }
] as const;

export interface HdsaEvent extends TLEvent {
  section: string;
  subsection: string;
  link: string;
}

export interface LinkPreview {
  title: string;
  site: string;
  description: string;
  image: string;
}

export type LinkPreviews = Record<string, LinkPreview>;

export interface HdsaData {
  title?: TLEvent;
  events: HdsaEvent[];
}

const SUB = /data-subsection="([^"]*)"/;
const HREF = /href=["'](https?:[^"']+)["']/;
const DRIVE_ID = /^https:\/\/(?:lh3\.googleusercontent\.com\/d\/|drive\.google\.com\/file\/d\/)([^/?#=]+)/;
const DRIVE_IMAGE = /^https:\/\/lh3\.googleusercontent\.com\/d\//;
const DRIVE_IFRAME = /<iframe[^>]+src=["'](https:\/\/drive\.google\.com\/file\/d\/[^/"']+)\/preview["']/;

function fixLinks(html: string): string {
  return html.replace(/https?:\/\/sacda\.ca\/exhibits\/legal-history\/?/g, 'https://sacda.ufv.ca/exhibits/legal-history');
}

function fixMedia(media: TLEvent['media']): TLEvent['media'] {
  if (!media?.url) return media;
  const url = media.url.trim();
  if (DRIVE_IMAGE.test(url)) return { ...media, url, mimeType: 'image/jpeg' };
  const frame = url.match(DRIVE_IFRAME);
  if (frame) return { ...media, url: `${frame[1]}/view` };
  return media;
}

function decade(e: TLEvent): TLEvent {
  const d = e.start_date;
  const start = d?.display_date?.trim().match(/^(\d{3}0)s$/)?.[1];
  if (!d || !start) return e;
  return { ...e, start_date: { year: Number(start), display_date: d.display_date } };
}

function clean(e: TLEvent): TLEvent {
  const { background: _b, group: _g, ...rest } = decade(e);
  const media = fixMedia(rest.media);
  const text = rest.text?.text ? { ...rest.text, text: fixLinks(rest.text.text) } : rest.text;
  return { ...rest, ...(media ? { media } : {}), ...(text ? { text } : {}) };
}

export function prepare(timeline: TLTimeline): HdsaData {
  const events = timeline.events.map((e, i) => {
    const section = (e.group ?? '').match(/^(\d+)\./)?.[1] ?? '';
    const subsection = e.text?.text?.match(SUB)?.[1] ?? '';
    const link = e.text?.text?.match(HREF)?.[1] ?? '';
    return { ...clean(e), unique_id: `s${section || 0}-${i}`, section, subsection, link };
  });
  events.sort((a, b) => when(a) - when(b));
  return { title: timeline.title ? clean(timeline.title) : undefined, events };
}

function when(e: TLEvent): number {
  const d = e.start_date;
  if (!d) return Infinity;
  return Number(d.year) * 10000 + Number(d.month ?? 0) * 100 + Number(d.day ?? 0);
}

export function subsectionsOf(events: HdsaEvent[], section: string): string[] {
  return [...new Set(events.filter((e) => e.section === section).map((e) => e.subsection).filter(Boolean))];
}

function escape(s: string): string {
  return s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

const SITES: Record<string, string> = {
  'digital.lib.sfu.ca': 'SFU Digital Collections',
  'sacda.ca': 'South Asian Canadian Digital Archive',
  'sacda.ufv.ca': 'South Asian Canadian Digital Archive',
  'vancouverhistory.ca': 'Vancouver History'
};

function siteOf(url: string): string {
  const host = new URL(url).hostname.replace(/^www\./, '');
  return SITES[host] ?? host;
}

function citationOf(html: string): string {
  const source = html.match(/<p class="hdsa-src">([\s\S]*?)<\/p>/)?.[1] ?? '';
  return source
    .replace(/<a\b[\s\S]*?<\/a>/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/^\s*Source:\s*/i, '')
    .trim();
}

function fallback(url: string, html: string): LinkPreview | undefined {
  try {
    const site = siteOf(url);
    return { site, title: citationOf(html) || site, description: '', image: '' };
  } catch {
    return undefined;
  }
}

function card(url: string, p: LinkPreview): string {
  const image = p.image ? `<img src="${escape(p.image)}" alt="" loading="lazy" />` : '';
  const description = p.description ? `<span class="hdsa-link__text">${escape(p.description)}</span>` : '';
  return `<a class="hdsa-link${p.image ? '' : ' hdsa-link--plain'}" href="${escape(url)}" target="_blank" rel="noopener noreferrer">${image}<span class="hdsa-link__body"><span class="hdsa-link__site">${escape(p.site)}</span><strong>${escape(p.title)}</strong>${description}<span class="hdsa-link__go">View source ↗</span></span></a>`;
}

function thumbnail(url: string | undefined): string {
  const id = url?.trim().match(DRIVE_ID)?.[1];
  return id ? `https://lh3.googleusercontent.com/d/${id}=w480` : '';
}

function present({ section: _s, subsection: _u, link, ...e }: HdsaEvent, links: LinkPreviews): TLEvent {
  if (e.media?.url) return { ...e, backdrop: thumbnail(e.media.url) || e.media.url } as TLEvent;
  const preview = link ? (links[link] ?? fallback(link, e.text?.text ?? '')) : undefined;
  if (!preview) return e;
  return { ...e, media: { url: card(link, preview) }, backdrop: preview.image || undefined } as TLEvent;
}

function opening(): TLEvent {
  return {
    text: {
      headline: '',
      text: '<p class="hdsa-credit hdsa-cover">*Wooden bridge over slough at Jericho Beach. City of Vancouver Archives.</p>'
    },
    background: { url: asset('images/jericho.webp'), color: '#414042' }
  };
}

export function view(data: HdsaData, links: LinkPreviews = {}): TLTimeline {
  return { title: opening(), events: data.events.map((e) => present(e, links)) };
}

export function slideOf(data: HdsaData, section: string, subsection = 'all'): number {
  if (section === 'all') return 0;
  const i = data.events.findIndex((e) => e.section === section && (subsection === 'all' || e.subsection === subsection));
  return i < 0 ? 0 : i + 1;
}

export function eventAt(data: HdsaData, slide: number): HdsaEvent | undefined {
  return slide > 0 ? data.events[slide - 1] : undefined;
}
