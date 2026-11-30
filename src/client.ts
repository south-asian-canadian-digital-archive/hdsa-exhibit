import { hydrate, mount } from 'svelte';
import type { Component } from 'svelte';
import { EXHIBIT, type ExhibitContext } from './lib/exhibit';
import './styles/shadow.css';

type PageModule = { default: Component };

const pages = import.meta.glob<PageModule>('./pages/**/*.svelte');

function loader(page: string) {
  return pages[`./pages/${page || 'index'}.svelte`];
}

/**
 * The exhibit's custom element. The host page sends each page already
 * rendered, inside <template shadowrootmode="open">, so the text is in the
 * HTML without JavaScript. This element then makes it interactive.
 */
class ExhibitElement extends HTMLElement {
  #started = false;

  async connectedCallback() {
    if (this.#started) return;
    this.#started = true;

    // Browsers that do not parse declarative shadow DOM leave the template in
    // place; attach it by hand.
    let root = this.shadowRoot;
    const template = this.querySelector<HTMLTemplateElement>(':scope > template[shadowrootmode]');
    if (!root && template) {
      root = this.attachShadow({ mode: 'open' });
      root.appendChild(template.content);
      template.remove();
    }

    const page = (this.getAttribute('page') ?? '').replace(/^\/+|\/+$/g, '');
    const load = loader(page);
    if (!load) {
      console.error(`[${__EXHIBIT_TAG__}] unknown page "${page}"`);
      return;
    }
    const { default: Page } = await load();
    const context = new Map<symbol, ExhibitContext>([
      [EXHIBIT, { page, pageBase: (this.getAttribute('page-base') ?? '').replace(/\/+$/, '') }]
    ]);

    if (root && root.childNodes.length) {
      hydrate(Page, { target: root, context });
      return;
    }

    // Nothing was rendered on the server (e.g. the dev server): render here.
    root ??= this.attachShadow({ mode: 'open' });
    const css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = import.meta.env.BASE_URL + 'exhibit.css';
    root.appendChild(css);
    mount(Page, { target: root, context });
  }
}

if (!customElements.get(__EXHIBIT_TAG__)) {
  customElements.define(__EXHIBIT_TAG__, ExhibitElement);
}
