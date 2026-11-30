import { getContext } from 'svelte';

/** What the host page tells the exhibit. Set on the custom element. */
export interface ExhibitContext {
  /** URL of the exhibit's first page, no trailing slash (e.g. /exhibits/my-exhibit). */
  pageBase: string;
  /** The page being shown: '' for the first page, otherwise e.g. 'chapter-1'. */
  page: string;
}

export const EXHIBIT = Symbol('exhibit');

/**
 * The URL placeholder used while rendering at build time. Drupal replaces it
 * with the exhibit's real URL each time it serves a page.
 */
export const PAGE_BASE_PLACEHOLDER = '__EXHIBIT_PAGE_BASE__';

export function exhibit(): ExhibitContext {
  return getContext<ExhibitContext>(EXHIBIT);
}

/**
 * Link to another page of this exhibit. Pages are files in src/pages:
 * href('') is index.svelte, href('chapter-1') is chapter-1.svelte.
 * Every page is a real URL, so search engines index each one.
 */
export function href(page: string, hash = ''): string {
  const base = exhibit().pageBase;
  const path = page.replace(/^\/+|\/+$/g, '');
  return (path ? `${base}/${path}` : base || '/') + (hash ? `#${hash}` : '');
}

/**
 * URL of a file in public/. Use imports for files in src/ instead
 * (import photo from '../assets/photo.jpg').
 */
export function asset(path: string): string {
  return import.meta.env.BASE_URL + path.replace(/^\/+/, '');
}
