// @ts-check
import { defineConfig } from 'astro/config';
import { loadEnv } from 'vite';

import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import vercel from '@astrojs/vercel';

// URL pública do site. Ao registrar um domínio próprio (ex.: https://luveiculos.com.br),
// troque SOMENTE esta linha: canonical, Open Graph, sitemap e schema.org usam este valor.
const SITE_URL = 'https://lu-veiculos.vercel.app';

// Fotos do estoque vêm do Supabase Storage: liberamos esse endereço para o Astro otimizar as imagens.
const env = loadEnv(process.env.NODE_ENV ?? 'production', process.cwd(), '');
const supabaseHost = env.PUBLIC_SUPABASE_URL ? new URL(env.PUBLIC_SUPABASE_URL).hostname : undefined;

// https://astro.build/config
export default defineConfig({
  site: SITE_URL,
  // O site continua estático; só as rotas de /api rodam no servidor (funções da Vercel).
  adapter: vercel(),
  integrations: [
    react(),
    sitemap({ filter: (pagina) => !pagina.includes('/admin') && !pagina.includes('/api/') }),
  ],
  image: {
    remotePatterns: supabaseHost
      ? [{ protocol: 'https', hostname: supabaseHost, pathname: '/storage/v1/object/public/veiculos/**' }]
      : [],
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
