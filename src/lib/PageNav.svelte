<script lang="ts">
  import { exhibit, href } from './exhibit';

  const pages = [
    { path: '', label: 'Introduction' },
    { path: 'chapter-1', label: 'Chapter 1' }
  ];
  const current = exhibit().page;
</script>

<nav aria-label="Exhibit pages">
  {#each pages as p (p.path)}
    <a href={href(p.path)} aria-current={p.path === current ? 'page' : undefined}>{p.label}</a>
  {/each}
</nav>

<style>
  nav {
    display: flex;
    gap: 1.5rem;
    padding: 1rem 0;
    border-bottom: 1px solid color-mix(in srgb, var(--exhibit-ink) 15%, transparent);
  }
  a[aria-current='page'] {
    font-weight: 700;
    text-decoration: none;
  }
</style>
