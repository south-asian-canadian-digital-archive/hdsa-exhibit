<script module lang="ts">
  import type { PageMeta } from '../server';
  export const meta: PageMeta = {
    title: 'Introduction',
    description: 'The first page of the example exhibit.'
  };
</script>

<script lang="ts">
  import PageNav from '../lib/PageNav.svelte';
  import Counter from '../lib/Counter.svelte';
  import { href } from '../lib/exhibit';
</script>

<article>
  <PageNav />
  <h1>Example exhibit</h1>
  <p>
    This text is rendered when the exhibit is built, so it is in the page's HTML before any
    JavaScript runs. Search engines and link previews read it as normal page content.
  </p>
  <p>Interactive parts still work once the script loads: <Counter /></p>
  <p><a href={href('chapter-1')}>Continue to chapter 1</a></p>
</article>

<style>
  article {
    max-width: 46rem;
    margin: 0 auto;
    padding: 0 1.25rem 3rem;
  }
  h1 {
    font-size: 2.5rem;
    line-height: 1.15;
  }
</style>
