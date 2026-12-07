/**
 * Conexão "administrador" usada SÓ pelos scripts que rodam no computador (nunca no site).
 * Lê a chave secreta do arquivo .env.migracao (fora do GitHub):
 *   SUPABASE_URL=https://xxxx.supabase.co
 *   SUPABASE_SERVICE_ROLE_KEY=...      (chave "secret" / "service_role")
 *   SUPABASE_ANON_KEY=...              (chave pública, usada no teste de segurança)
 */
import { readFileSync, existsSync } from 'node:fs';
import { createClient } from '@supabase/supabase-js';
import type { Database } from '../src/lib/supabase/tipos-db';

function lerEnv(): Record<string, string> {
  const arquivo = new URL('../.env.migracao', import.meta.url);
  const vars: Record<string, string> = {};
  if (existsSync(arquivo)) {
    for (const linha of readFileSync(arquivo, 'utf8').split(/\r?\n/)) {
      const m = linha.match(/^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/);
      if (m) vars[m[1]] = m[2].replace(/^["']|["']$/g, '');
    }
  }
  return { ...vars, ...Object.fromEntries(Object.entries(process.env).filter(([k]) => k.startsWith('SUPABASE_')) as [string, string][]) };
}

export const env = lerEnv();

export function exigir(nome: string): string {
  const v = env[nome];
  if (!v) {
    console.error(`Falta ${nome} no arquivo .env.migracao`);
    process.exit(1);
  }
  return v;
}

export function supabaseAdmin() {
  return createClient<Database>(exigir('SUPABASE_URL'), exigir('SUPABASE_SERVICE_ROLE_KEY'), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
