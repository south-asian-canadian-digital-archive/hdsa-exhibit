declare module '@knight-lab/timeline-ng' {
  import type { Component } from 'svelte';
  import type { TLTimeline } from '@knight-lab/timeline-ng-core';

  export type LoadResult = { ok: true; timeline: TLTimeline } | { ok: false; error: string };
  export const SlidePlayer: Component<Record<string, unknown>>;
  export function loadTimeline(source: string): Promise<LoadResult>;
}
