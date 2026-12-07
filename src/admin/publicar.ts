/**
 * Pede para a Vercel gerar o site de novo (o site público é estático).
 * A rota /api/publicar confere se quem pediu é da equipe e só então aciona o "Deploy Hook".
 */
import { supabase } from '../lib/supabase/navegador';

export async function publicarSite(): Promise<'ok' | 'falhou'> {
  try {
    const { data } = await supabase().auth.getSession();
    const token = data.session?.access_token;
    if (!token) return 'falhou';
    const r = await fetch('/api/publicar', { method: 'POST', headers: { Authorization: `Bearer ${token}` } });
    return r.ok ? 'ok' : 'falhou';
  } catch {
    return 'falhou';
  }
}
