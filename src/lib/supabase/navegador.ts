/** Conexão com o Supabase usada pelo painel /admin (no navegador, só com a chave pública). */
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Database } from './tipos-db';

const URL_SUPABASE = import.meta.env.PUBLIC_SUPABASE_URL as string | undefined;
const CHAVE_PUBLICA = import.meta.env.PUBLIC_SUPABASE_ANON_KEY as string | undefined;

export const supabaseConfigurado = Boolean(URL_SUPABASE && CHAVE_PUBLICA);

let cliente: SupabaseClient<Database> | undefined;

export function supabase(): SupabaseClient<Database> {
  if (!supabaseConfigurado) throw new Error('Supabase não configurado (PUBLIC_SUPABASE_URL / PUBLIC_SUPABASE_ANON_KEY).');
  cliente ??= createClient<Database>(URL_SUPABASE!, CHAVE_PUBLICA!, {
    auth: { persistSession: true, autoRefreshToken: true, storageKey: 'lu-veiculos-painel' },
  });
  return cliente;
}

export function urlPublicaFoto(caminho: string): string {
  return supabase().storage.from('veiculos').getPublicUrl(caminho).data.publicUrl;
}
