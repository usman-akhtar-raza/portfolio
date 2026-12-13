import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://www.usmandevhub.top',
  trailingSlash: 'always',
  integrations: [
    sitemap({
      namespaces: { news: false, video: false, xhtml: false },
      serialize(item) {
        // Dates reflect content edits. Do not stamp every URL on every build.
        if (/^\/(?:$|about\/|projects\/|us\/|uk\/|services\/)/.test(new URL(item.url).pathname)) {
          item.lastmod = '2026-12-13';
        }
        return item;
      },
      filter: (page) => !page.endsWith('/thank-you/'),
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
