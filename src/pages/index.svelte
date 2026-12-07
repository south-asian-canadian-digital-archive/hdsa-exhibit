<script module lang="ts">
  import type { PageMeta } from '../server';
  export const meta: PageMeta = {
    title: 'Historic Discrimination of South Asian Canadians in Vancouver, BC',
    description:
      'A timeline of the City of Vancouver’s past decisions and actions that discriminated against South Asian Canadian communities.'
  };
</script>

<script lang="ts">
  import Timeline from '../lib/Timeline.svelte';
  import Divider from '../lib/Divider.svelte';
  import References from '../lib/References.svelte';
  import { onMount } from 'svelte';
  import { asset } from '../lib/exhibit';

  let hero: HTMLElement;

  onMount(() => {
    const fit = () => {
      const top = hero.getBoundingClientRect().top + window.scrollY;
      hero.style.setProperty('--hero-top', `${Math.round(top)}px`);
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(document.documentElement);
    return () => observer.disconnect();
  });
</script>

<section class="hero" bind:this={hero} style="--hero: url('{asset('images/hero.webp')}')">
  <div class="wrap">
    <h1>Historic Discrimination of<br class="wide" /> South Asian Canadians in Vancouver,<br class="wide" /> British Columbia</h1>
  </div>
  <p class="credit" title="Clearing of Second Shaughnessy Heights for subdivision, 1912. City of Vancouver Archives, AM54-S4-: Van Sc P122.">*Clearing of Second Shaughnessy Heights for subdivision, 1912. City of Vancouver Archives, AM54-S4-: Van Sc P122.</p>
</section>

<Divider />

<section class="about">
  <figure class="photo">
    <img src={asset('images/burn-pile.webp')} alt="A burn pile in a Vancouver residential area" loading="lazy" />
    <figcaption title="Burn pile in a residential area. City of Vancouver Archives, CVA 312-21.">*Burn pile in a residential area. City of Vancouver Archives, CVA 312-21.</figcaption>
  </figure>
  <div class="wrap grid">
    <h2>About the project</h2>
    <div class="text">
      <p>
        This project undertakes broad and targeted research with a narrowed focus on early 1900s
        history to identify the City of Vancouver’s (the City) past decisions and actions—through its
        elected officials and staff —that have discriminated against and impacted South Asian
        Canadian communities in Vancouver. The work is intended to document the City’s history of
        discrimination providing transparency, truth telling and accountability.
      </p>
      <p>
        This is part of the City’s wider work on the Historical Discrimination of South Asian
        Canadians (HDSA) project and will inform a future report back to Council with staff
        recommendations on cultural redress actions including a potential apology, policy
        amendments and other City actions.
      </p>
      <p>
        The City recognizes that those in Canadian diasporic communities do not all identify as
        ‘South Asian’ and within the final report, individual identities, groups and names within
        the various sub-communities will be used whenever possible.
      </p>
    </div>
  </div>
</section>

<Divider />

<section class="timeline">
  <Timeline />
</section>

<Divider />

<section class="about flip">
  <figure class="photo">
    <img src={asset('images/acknowledgements.webp')} alt="A group of Sikh men in the rain on the Vancouver waterfront" loading="lazy" />
    <figcaption title="Group of Sikh men in the rain on the waterfront. City of Vancouver Archives, CVA 1376-510.">*Group of Sikh men in the rain on the waterfront. City of Vancouver Archives, CVA 1376-510.</figcaption>
  </figure>
  <div class="wrap grid">
    <h2>Acknowledgements</h2>
    <div class="text">
      <p>
        This timeline was developed in the fall of 2026 as part of the research undertaken by the
        core research team in partnership with the City of Vancouver’s Cultural Redress team within
        Arts, Culture and Community Services, for the Historical Discrimination of South Asian
        Canadians project.
      </p>
      <p>
        Drawing on a rich body of archival records, historical newspapers, ephemera, published
        scholarship, and community histories, the timeline documents the experiences of South Asian
        Canadians between 1904 and 1970, with particular attention to the history of racial
        discrimination and exclusion, community resistance, and advocacy for equal rights.
      </p>
      <p>
        We gratefully acknowledge the individuals, families, communities, institutions, and
        researchers whose dedication to preserving, documenting, and sharing South Asian Canadian
        histories has made this exhibition possible.
      </p>
    </div>
  </div>
</section>

<Divider />

<div class="wrap">
  <References />
</div>

<style>
  .wrap {
    max-width: 64rem;
    margin: 0 auto;
    padding-inline: 1rem;
  }
  .hero {
    position: relative;
    display: flex;
    align-items: flex-end;
    height: calc(100svh - var(--hero-top, 150px));
    min-height: 420px;
    padding: 4rem 0 3.5rem;
    color: #fff;
    background:
      linear-gradient(to top, rgb(20 20 22 / 0.85) 0%, rgb(20 20 22 / 0.35) 55%, rgb(20 20 22 / 0.15) 100%),
      var(--hero) center 40% / cover no-repeat,
      var(--exhibit-ink);
  }
  .hero .wrap {
    width: 100%;
  }
  h1 {
    margin: 0;
    font-size: clamp(1.75rem, 4.5vw, 3.5rem);
    line-height: 1.05;
    color: #fff;
  }
  .credit {
    position: absolute;
    right: 1rem;
    bottom: 0.5rem;
    left: 1rem;
    margin: 0;
    font-size: 0.75rem;
    text-align: right;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    color: rgb(255 255 255 / 0.75);
  }
  .about {
    position: relative;
    display: flex;
    min-height: 80vh;
  }
  .photo {
    position: absolute;
    inset: 0 auto 0 0;
    width: calc(50% - 1.5rem);
    margin: 0;
    background: var(--exhibit-ink);
  }
  .photo img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .photo::after {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(to top, rgb(20 20 22 / 0.8) 0%, rgb(20 20 22 / 0.2) 60%, rgb(20 20 22 / 0.1) 100%);
  }
  .photo figcaption {
    position: absolute;
    left: 1rem;
    right: 1rem;
    bottom: 0.5rem;
    z-index: 1;
    font-size: 0.75rem;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    color: rgb(255 255 255 / 0.75);
  }
  .grid {
    position: relative;
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: 3rem;
    width: 100%;
  }
  .grid h2 {
    align-self: end;
    margin: 0;
    padding: 4rem 0 3.5rem;
    font-size: clamp(2rem, 4vw, 3rem);
    color: #fff;
  }
  .text {
    align-self: end;
    padding-block: 4rem 3.5rem;
  }
  .text p:last-child {
    margin-bottom: 0;
  }
  .text p {
    margin: 0 0 1.1rem;
    font-size: 1.1rem;
  }
  .flip .photo {
    inset: 0 0 0 auto;
  }
  .flip .photo figcaption {
    text-align: right;
  }
  .flip .grid h2 {
    order: 2;
    padding-left: 2rem;
  }
  .flip .grid .text {
    order: 1;
  }
  .timeline {
    padding: 0;
  }
  @media (min-width: 768px) {
    .wrap {
      padding-inline: 4rem;
    }
  }
  @media (max-width: 767px) {
    .wide {
      display: none;
    }
    .hero {
      padding-bottom: 5rem;
    }
    .about {
      display: block;
      min-height: 0;
    }
    .photo {
      position: relative;
      width: 100%;
      height: 60vh;
    }
    .grid {
      grid-template-columns: 1fr;
      gap: 0;
    }
    .grid h2 {
      padding: 2.5rem 0 0;
      color: var(--exhibit-ink);
    }
    .flip .grid h2,
    .flip .grid .text {
      order: 0;
    }
    .flip .grid h2 {
      padding-left: 0;
    }
    .text {
      padding-block: 1.5rem 3rem;
    }
  }
</style>
