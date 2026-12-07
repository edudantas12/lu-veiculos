/**
 * POST /api/publicar — pede para a Vercel gerar o site de novo depois de uma alteração no painel.
 * Roda no servidor (função da Vercel): o endereço secreto do Deploy Hook nunca vai para o navegador.
 * Só aceita pedidos de quem está logado E faz parte da equipe.
 */
import type { APIRoute } from 'astro';

export const prerender = false;

const env = (nome: string) => process.env[nome] ?? (import.meta.env[nome] as string | undefined);

export const POST: APIRoute = async ({ request }) => {
  const url = env('PUBLIC_SUPABASE_URL');
  const chave = env('PUBLIC_SUPABASE_ANON_KEY');
  const hook = env('VERCEL_DEPLOY_HOOK_URL');
  if (!url || !chave || !hook) return resposta(503, 'Publicação automática não configurada.');

  const token = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '');
  if (!token) return resposta(401, 'Faça login.');

  // Pergunta ao banco, com o login de quem pediu, se a pessoa é da equipe
  const r = await fetch(`${url}/rest/v1/rpc/eh_equipe`, {
    method: 'POST',
    headers: { apikey: chave, Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: '{}',
  });
  if (!r.ok || (await r.json()) !== true) return resposta(403, 'Sem permissão.');

  const deploy = await fetch(hook, { method: 'POST' });
  if (!deploy.ok) return resposta(502, 'A Vercel não aceitou o pedido de publicação.');
  return resposta(202, 'Publicação iniciada.');
};

function resposta(status: number, mensagem: string) {
  return new Response(JSON.stringify({ mensagem }), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
}
