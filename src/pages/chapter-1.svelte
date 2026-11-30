<script module lang="ts">
  import type { PageMeta } from '../server';
  export const meta: PageMeta = {
    title: 'Chapter 1',
    description: 'Each file in src/pages is its own page with its own URL.'
  };
</script>

<script lang="ts">
  import PageNav from '../lib/PageNav.svelte';
  import { href } from '../lib/exhibit';
</script>

<article>
  <PageNav />
  <h1>Chapter 1</h1>
  <p>
    Every <code>.svelte</code> file in <code>src/pages</code> becomes a page. Link between pages
    with <code>href()</code>, never with hardcoded URLs: the site decides where the exhibit lives.
  </p>
  <p><a href={href('')}>Back to the introduction</a></p>
</article>

<style>
  article {
    max-width: 46rem;
    margin: 0 auto;
    padding: 0 1.25rem 3rem;
  }
</style>
