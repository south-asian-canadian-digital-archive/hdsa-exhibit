<script lang="ts">
  // Shows that the server-rendered page becomes interactive in the browser.
  let count = $state(0);
</script>

<button type="button" onclick={() => count++}>Clicked {count} {count === 1 ? 'time' : 'times'}</button>

<style>
  button {
    font: inherit;
    padding: 0.4rem 0.9rem;
    border: 1px solid var(--exhibit-accent);
    background: transparent;
    color: var(--exhibit-accent);
    cursor: pointer;
  }
</style>
