import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { fileURLToPath } from 'node:url';
import config from './exhibit.config.js';

// The site that hosts the exhibit decides where its files live, so the build
// uses a placeholder base. The Drupal module replaces it with the real URL of
// the release when it deploys the build. Do not hardcode asset URLs: import
// assets, or use asset() from src/lib/exhibit.ts.
export const ASSET_BASE = '/__EXHIBIT_ASSET_BASE__/';

export default defineConfig(({ command }) => ({
  base: command === 'build' ? ASSET_BASE : '/',
  plugins: [svelte()],
  // The timeline player is the sacda branch of the org's timeline-ng fork,
  // checked out as a submodule. It is compiled from source because the npm
  // build bundles its own copy of Svelte's runtime.
  resolve: {
    alias: {
      '@knight-lab/timeline-ng': fileURLToPath(new URL('./vendor/timeline-ng/packages/player/src/index.ts', import.meta.url))
    }
  },
  define: {
    __EXHIBIT_TAG__: JSON.stringify(config.tag)
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    cssCodeSplit: false,
    modulePreload: { polyfill: false },
    rolldownOptions: {
      input: 'src/client.ts',
      output: {
        entryFileNames: 'exhibit.js',
        chunkFileNames: 'chunks/[name]-[hash].js',
        assetFileNames: (info) =>
          info.names?.some((n) => n.endsWith('.css')) ? 'exhibit.css' : 'assets/[name]-[hash][extname]'
      }
    }
  }
}));
