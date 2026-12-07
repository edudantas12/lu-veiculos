/**
 * Testa as regras de segurança do banco agindo como VISITANTE (só a chave pública).
 * Tudo marcado "deve falhar" precisa ser bloqueado; senão o script termina com erro.
 *   npm run db:testar-seguranca
 */
import { createClient } from '@supabase/supabase-js';
import type { Database } from '../src/lib/supabase/tipos-db';
import { exigir, supabaseAdmin } from './_supabase-admin';

const visitante = createClient<Database>(exigir('SUPABASE_URL'), exigir('SUPABASE_ANON_KEY'), {
  auth: { persistSession: false },
});
const admin = supabaseAdmin();
let falhou = 0;

function resultado(ok: boolean, descricao: string, detalhe = '') {
  console.log(`${ok ? '✓' : '✗ FALHA'}  ${descricao}${detalhe ? ` — ${detalhe}` : ''}`);
  if (!ok) falhou++;
}

// Prepara um veículo VENDIDO para conferir que o visitante não o vê
const { data: vendido } = await admin
  .from('veiculos')
  .insert({ slug: 'teste-seguranca-vendido', tipo: 'carro', marca: 'Teste', modelo: 'Vendido', ano_fabricacao: 2020, ano_modelo: 2020, status: 'vendido' })
  .select('id')
  .single();

try {
  // 1. Pode ler veículos visíveis
  const lista = await visitante.from('veiculos').select('id,status');
  resultado(!lista.error && (lista.data?.length ?? 0) > 0, 'visitante lê veículos disponíveis');
  resultado(!lista.data?.some((v) => v.status === 'vendido'), 'visitante NÃO vê veículos vendidos (deve falhar)');

  // 2. Não pode alterar estoque
  const ins = await visitante.from('veiculos').insert({ slug: 'hacker', tipo: 'carro', marca: 'X', modelo: 'Y', ano_fabricacao: 2020, ano_modelo: 2020 });
  resultado(Boolean(ins.error), 'visitante cadastra veículo (deve falhar)', ins.error?.message);
  const upd = await visitante.from('veiculos').update({ marca: 'Hackeado' }).neq('id', '00000000-0000-0000-0000-000000000000').select('id');
  resultado(Boolean(upd.error) || (upd.data?.length ?? 0) === 0, 'visitante edita veículo (deve falhar)', upd.error?.message);
  const del = await visitante.from('veiculos').delete().neq('id', '00000000-0000-0000-0000-000000000000').select('id');
  resultado(Boolean(del.error) || (del.data?.length ?? 0) === 0, 'visitante exclui veículo (deve falhar)', del.error?.message);

  // 3. Pode criar lead, mas não ler / editar
  const lead = await visitante.from('leads').insert({ tipo: 'interesse_veiculo', veiculo_descricao: 'TESTE DE SEGURANÇA', dados: { teste: 'sim' }, origem: 'teste' });
  resultado(!lead.error, 'visitante cria lead', lead.error?.message);
  const leadStatus = await visitante.from('leads').insert({ tipo: 'interesse_veiculo', status: 'vendido', dados: {} });
  resultado(Boolean(leadStatus.error), 'visitante cria lead já como "vendido" (deve falhar)', leadStatus.error?.message);
  const leadObs = await visitante.from('leads').insert({ tipo: 'interesse_veiculo', observacao: 'x', dados: {} });
  resultado(Boolean(leadObs.error), 'visitante cria lead com observação (deve falhar)', leadObs.error?.message);
  const leadRuim = await visitante.from('leads').insert({ tipo: 'interesse_veiculo', telefone: 'abc', dados: {} });
  resultado(Boolean(leadRuim.error), 'visitante cria lead com telefone inválido (deve falhar)', leadRuim.error?.message);
  const ler = await visitante.from('leads').select('*');
  resultado(Boolean(ler.error) || (ler.data?.length ?? 0) === 0, 'visitante lê leads (deve falhar)', ler.error?.message);
  const editar = await visitante.from('leads').update({ status: 'perdido' }).neq('id', '00000000-0000-0000-0000-000000000000').select('id');
  resultado(Boolean(editar.error) || (editar.data?.length ?? 0) === 0, 'visitante edita lead (deve falhar)', editar.error?.message);

  // 4. Equipe
  const eq = await visitante.from('equipe').select('*');
  resultado(Boolean(eq.error) || (eq.data?.length ?? 0) === 0, 'visitante lê lista da equipe (deve falhar)', eq.error?.message);
  const ehEquipe = await visitante.rpc('eh_equipe');
  resultado(ehEquipe.data === false, 'visitante não é equipe');

  // 5. Fotos
  const up = await visitante.storage.from('veiculos').upload('hacker.jpg', new Blob(['x'], { type: 'image/jpeg' }));
  resultado(Boolean(up.error), 'visitante envia foto (deve falhar)', up.error?.message);
  const listar = await visitante.storage.from('veiculos').list();
  resultado(Boolean(listar.error) || (listar.data?.length ?? 0) === 0, 'visitante lista as fotos do bucket (deve falhar)');
} finally {
  if (vendido) await admin.from('veiculos').delete().eq('id', vendido.id);
  await admin.from('leads').delete().eq('veiculo_descricao', 'TESTE DE SEGURANÇA');
}

console.log(falhou ? `\n${falhou} regra(s) com problema!` : '\nTodas as regras de segurança funcionaram.');
process.exit(falhou ? 1 : 0);
