/**
 * GET /api/manter-ativo — chamado 1x por dia pelo "cron" da Vercel (vercel.json).
 * O plano gratuito do Supabase pausa projetos sem uso por ~7 dias; esta consulta leve evita isso.
 */
import type { APIRoute } from 'astro';

export const prerender = false;

const env = (nome: string) => process.env[nome] ?? (import.meta.env[nome] as string | undefined);

export const GET: APIRoute = async ({ request }) => {
  const segredo = env('CRON_SECRET');
  if (segredo && request.headers.get('authorization') !== `Bearer ${segredo}`) {
    return new Response('Não autorizado', { status: 401 });
  }
  const url = env('PUBLIC_SUPABASE_URL');
  const chave = env('PUBLIC_SUPABASE_ANON_KEY');
  if (!url || !chave) return new Response('Supabase não configurado', { status: 503 });
  const r = await fetch(`${url}/rest/v1/veiculos?select=id&limit=1`, {
    headers: { apikey: chave, Authorization: `Bearer ${chave}` },
  });
  return new Response(r.ok ? 'ok' : `falhou (${r.status})`, { status: r.ok ? 200 : 502, headers: { 'Cache-Control': 'no-store' } });
};
