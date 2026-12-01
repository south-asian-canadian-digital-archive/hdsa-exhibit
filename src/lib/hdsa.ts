import type { TLEvent, TLTimeline } from '@knight-lab/timeline-ng-core';
import { asset } from './exhibit';

export const SHEET_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQHe0GvQTvpbeVNrxcMAqrZieTjKLDQ6dfI6rw_ZTByz7XjRKg4kClZPmE9JI-HHnJ1V5QeGb8o81ek/pubhtml';

export const SECTIONS = [
  { id: '1', name: 'Discriminatory Legislation', color: '#134959', ink: '#ffffff' },
  { id: '2', name: 'Racist Incidents', color: '#f99d2a', ink: '#414042' },
  { id: '3', name: 'Erasure & Displacement', color: '#11808d', ink: '#ffffff' },
  { id: '4', name: 'Human Rights Violations', color: '#414042', ink: '#ffffff' }
] as const;

export interface HdsaEvent extends TLEvent {
  section: string;
  subsection: string;
}

export interface HdsaData {
  title?: TLEvent;
  events: HdsaEvent[];
}

const SUB = /data-subsection="([^"]*)"/;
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

function clean(e: TLEvent): TLEvent {
  const { background: _b, group: _g, ...rest } = e;
  const media = fixMedia(rest.media);
  const text = rest.text?.text ? { ...rest.text, text: fixLinks(rest.text.text) } : rest.text;
  return { ...rest, ...(media ? { media } : {}), ...(text ? { text } : {}) };
}

export function prepare(timeline: TLTimeline): HdsaData {
  const events = timeline.events.map((e, i) => {
    const section = (e.group ?? '').match(/^(\d+)\./)?.[1] ?? '';
    const subsection = e.text?.text?.match(SUB)?.[1] ?? '';
    return { ...clean(e), unique_id: `s${section || 0}-${i}`, section, subsection };
  });
  return { title: timeline.title ? clean(timeline.title) : undefined, events };
}

export function subsectionsOf(events: HdsaEvent[], section: string): string[] {
  return [...new Set(events.filter((e) => e.section === section).map((e) => e.subsection).filter(Boolean))];
}

function strip({ section: _s, subsection: _u, ...e }: HdsaEvent): TLEvent {
  return e;
}

function opening(events: HdsaEvent[]): TLEvent {
  const years = events.map((e) => Number(e.start_date?.year)).filter((y) => y > 0);
  const range = years.length ? `${Math.min(...years)}–${Math.max(...years)}` : '';
  const names = SECTIONS.map((s) => s.name);
  return {
    text: {
      headline: `The timeline${range ? `, ${range}` : ''}`,
      text:
        `<p>This timeline brings together ${events.length} records of the City of Vancouver’s decisions and actions that affected South Asian Canadians.</p>` +
        `<p>It is arranged in four sections: ${names.slice(0, -1).join(', ')} and ${names.at(-1)}. Use the arrows or the navigator below to move through the entries, or choose a section above.</p>` +
        `<p class="hdsa-credit">Background: Wooden bridge over slough at Jericho Beach. City of Vancouver Archives.</p>`
    },
    background: { url: asset('images/jericho.webp'), color: '#414042' }
  };
}

export function view(data: HdsaData, section: string, subsection: string): TLTimeline {
  if (section === 'all') return { title: opening(data.events), events: data.events.map(strip) };
  const meta = SECTIONS.find((s) => s.id === section);
  const events = data.events.filter((e) => e.section === section && (subsection === 'all' || e.subsection === subsection));
  const subs = subsectionsOf(data.events, section);
  const intro =
    subsection === 'all'
      ? `<p>${events.length} entries${subs.length > 1 ? ` in ${subs.length} parts: ${subs.join(' · ')}` : ''}.</p>`
      : `<p>Part of ${meta?.name ?? ''}. ${events.length} entries.</p>`;
  return {
    title: {
      text: { headline: subsection === 'all' ? (meta?.name ?? '') : subsection, text: intro },
      background: { color: meta?.color }
    },
    events: events.map(strip)
  };
}
