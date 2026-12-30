import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// Served from the root of the custom domain (public/CNAME), so no `base` is needed.
export default defineConfig({
  site: 'https://versingo.com',
  integrations: [sitemap()],
  vite: { plugins: [tailwindcss()] },
});
