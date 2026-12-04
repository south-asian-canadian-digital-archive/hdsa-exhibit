<script lang="ts">
  import { onMount } from 'svelte';
  import type { Component } from 'svelte';
  import type { TLTimeline } from '@knight-lab/timeline-ng-core';
  import { SECTIONS, SHEET_URL, eventAt, prepare, slideOf, subsectionsOf, view, type HdsaData, type LinkPreviews } from './hdsa';
  import { asset } from './exhibit';

  type PlayerProps = {
    timeline: TLTimeline;
    theme?: 'light' | 'dark' | 'auto';
    initialZoom?: number;
    initialIndex?: number;
    onslide?: (index: number) => void;
    step?: (index: number, direction: 1 | -1) => number;
    maxRows?: number;
  };

  let Player = $state<Component<PlayerProps> | null>(null);
  let data = $state<HdsaData | null>(null);
  let links = $state<LinkPreviews>({});
  let error = $state('');
  let section = $state('all');
  let subsection = $state('all');
  let target = $state(0);
  let pinned = $state(false);
  let maxRows = $state(13);

  function fitRows() {
    const h = window.innerHeight;
    maxRows = h >= 860 ? 13 : h >= 700 ? 8 : 5;
  }

  const timeline = $derived(data ? view(data, links) : null);
  const subsections = $derived(data && pinned ? subsectionsOf(data.events, section) : []);
  const current = $derived(SECTIONS.find((s) => s.id === section));
  const color = $derived(current?.color ?? '#414042');
  const ink = $derived(current?.ink ?? '#ffffff');

  onMount(() => {
    fitRows();
    window.addEventListener('resize', fitRows);
    return () => window.removeEventListener('resize', fitRows);
  });

  onMount(async () => {
    const { SlidePlayer, loadTimeline } = await import('@knight-lab/timeline-ng');
    const [result, previews] = await Promise.all([
      loadTimeline(SHEET_URL),
      fetch(asset('links.json'))
        .then((r) => (r.ok ? r.json() : {}))
        .catch(() => ({}))
    ]);
    links = previews as LinkPreviews;
    if (!result.ok) {
      error = result.error;
      return;
    }
    data = prepare(result.timeline);
    Player = SlidePlayer as unknown as Component<PlayerProps>;
  });


  function pick(id: string, sub = 'all') {
    if (!data) return;
    pinned = id !== 'all';
    section = id;
    subsection = sub;
    target = slideOf(data, id, sub);
  }

  function follow(index: number) {
    if (!data) return;
    target = index;
    const event = eventAt(data, index);
    if (!event) {
      pinned = false;
      section = 'all';
      subsection = 'all';
      return;
    }
    if (event.section && event.section !== section) {
      section = event.section;
      subsection = 'all';
    }
    if (subsection !== 'all' && event.subsection !== subsection) subsection = 'all';
  }

  function step(index: number, direction: 1 | -1): number {
    if (!data || !pinned) return index + direction;
    for (let i = index + direction; i >= 1 && i <= data.events.length; i += direction) {
      const e = data.events[i - 1];
      if (e.section === section && (subsection === 'all' || e.subsection === subsection)) return i;
    }
    return -1;
  }
</script>

<div class="explorer" style="--c: {color}; --c-ink: {ink}">
  <div class="wrap">
    <div class="head">
    <h2>Timeline</h2>
    <nav class="tabs" aria-label="Sections">
      <button type="button" class="tab" style="--tab: #414042; --tab-ink: #fff" aria-pressed={!pinned} onclick={() => pick('all')}>
        All events
      </button>
      {#each SECTIONS as s (s.id)}
        <button type="button" class="tab" class:current={!pinned && section === s.id} style="--tab: {s.color}; --tab-ink: {s.ink}" aria-pressed={pinned && section === s.id} onclick={() => pick(s.id)}>
          <span class="swatch"></span>{s.name}
        </button>
      {/each}
    </nav>
    </div>

    {#if subsections.length}
      <nav class="chips" aria-label="Subsections">
        <button type="button" aria-pressed={subsection === 'all'} onclick={() => pick(section)}>Whole section</button>
        {#each subsections as u (u)}
          <button type="button" aria-pressed={subsection === u} onclick={() => pick(section, u)}>{u}</button>
        {/each}
      </nav>
    {/if}
  </div>

  <div class="stage">
    {#if Player && timeline}
      <Player {timeline} theme="light" initialZoom={2.5} initialIndex={target} onslide={follow} {step} {maxRows} />
    {:else if error}
      <p class="status">The timeline could not be loaded. {error}</p>
    {:else}
      <p class="status">Loading the timeline…</p>
      <noscript><p class="status">The interactive timeline needs JavaScript.</p></noscript>
    {/if}
  </div>
</div>

<style>
  .wrap {
    max-width: 64rem;
    margin: 0 auto;
    padding-inline: 1rem;
  }
  .head {
    display: grid;
    gap: 1.25rem;
    padding-block: 3rem 1.5rem;
  }
  h2 {
    margin: 0;
    font-size: clamp(2rem, 4vw, 3rem);
    line-height: 1.1;
  }
  .tabs {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }
  .tab {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    font: inherit;
    font-size: 0.95rem;
    font-weight: 600;
    padding: 0.5rem 0.9rem;
    border: 1px solid #d9d9d9;
    border-radius: 0;
    background: #fff;
    color: var(--exhibit-ink);
    cursor: pointer;
  }
  .tab:hover,
  .tab.current {
    border-color: var(--tab);
  }
  .tab[aria-pressed='true'] {
    background: var(--tab);
    border-color: var(--tab);
    color: var(--tab-ink);
  }
  .swatch {
    width: 0.7rem;
    height: 0.7rem;
    background: var(--tab);
  }
  .tab[aria-pressed='true'] .swatch {
    outline: 1px solid var(--tab-ink);
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    margin: 0 0 1.25rem;
  }
  .chips button {
    font: inherit;
    font-size: 0.875rem;
    padding: 0.3rem 0.75rem;
    border: 1px solid #d9d9d9;
    border-radius: 0;
    background: #f1f2f2;
    color: var(--exhibit-ink);
    cursor: pointer;
  }
  .chips button:hover {
    border-color: var(--c);
  }
  .chips button[aria-pressed='true'] {
    background: var(--c);
    border-color: var(--c);
    color: var(--c-ink);
  }
  .stage {
    --stage-h: max(90vh, 560px);
    height: var(--stage-h);
    margin-inline: 0.75rem;
    border: 2px solid var(--exhibit-ink);
    background: var(--exhibit-paper);
    --tl-color-accent: #11808d;
    --tl-body-link-color: #11808d;
  }
  .status {
    display: grid;
    place-items: center;
    height: 100%;
    margin: 0;
    color: var(--exhibit-muted);
  }
  @media (min-width: 768px) {
    .wrap {
      padding-inline: 4rem;
    }
    .stage {
      --stage-h: calc(max(90vh, 560px) + 9rem);
      margin-inline: 2rem;
    }
    .head {
      padding-top: 3.5rem;
    }
  }
</style>
