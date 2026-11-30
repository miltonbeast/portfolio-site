// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://martyneast.co.uk',
  output: 'static',
  trailingSlash: 'ignore',
  build: {
    // Keep CSS in files so the content security policy can stay strict (no inline styles).
    inlineStylesheets: 'never',
  },
  vite: {
    build: {
      // Same for scripts: Astro inlines small ones by default, which script-src 'self' would block.
      assetsInlineLimit: 0,
    },
  },
});
