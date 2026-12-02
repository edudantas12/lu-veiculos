// @ts-check
import { defineConfig } from 'astro/config';

import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

// URL pública do site. Ao registrar um domínio próprio (ex.: https://luveiculos.com.br),
// troque SOMENTE esta linha: canonical, Open Graph, sitemap e schema.org usam este valor.
const SITE_URL = 'https://lu-veiculos.vercel.app';

// https://astro.build/config
export default defineConfig({
  site: SITE_URL,
  integrations: [react(), sitemap()],
  vite: {
    plugins: [tailwindcss()],
  },
});
