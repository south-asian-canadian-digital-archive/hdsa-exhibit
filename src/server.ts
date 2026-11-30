// Build-time entry: scripts/build.js renders every page with this module.
import { render } from 'svelte/server';
import type { Component } from 'svelte';
import { EXHIBIT, PAGE_BASE_PLACEHOLDER } from './lib/exhibit';

export interface PageMeta {
  title?: string;
  description?: string;
}

type PageModule = { default: Component; meta?: PageMeta };

const modules = import.meta.glob<PageModule>('./pages/**/*.svelte', { eager: true });

export const pages = Object.entries(modules).map(([file, mod]) => {
  const name = file.slice('./pages/'.length, -'.svelte'.length);
  const path = name === 'index' ? '' : name.replace(/\/index$/, '');
  return {
    path,
    meta: mod.meta ?? {},
    render() {
      const context = new Map([[EXHIBIT, { page: path, pageBase: PAGE_BASE_PLACEHOLDER }]]);
      return render(mod.default, { context }).body;
    }
  };
});
