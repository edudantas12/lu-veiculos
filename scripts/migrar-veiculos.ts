/**
 * Copia o estoque de src/data/veiculos.ts (e as fotos de src/assets/veiculos) para o Supabase.
 * Pode rodar de novo sem duplicar: veículo com o mesmo slug é atualizado, foto com o mesmo caminho é substituída.
 *
 *   npm run db:migrar            → migra
 *   npm run db:migrar -- --teste → só mostra o que faria, sem gravar nada
 */
import { readFileSync } from 'node:fs';
import sharp from 'sharp';
import { veiculos } from '../src/data/veiculos';
import { supabaseAdmin } from './_supabase-admin';

const teste = process.argv.includes('--teste');
const sb = supabaseAdmin();
const pastaFotos = new URL('../src/assets/veiculos/', import.meta.url);

const ativos = veiculos.filter((v) => (v.status ?? 'disponivel') !== 'vendido');
console.log(`${ativos.length} veículos para migrar${teste ? ' (modo teste: nada será gravado)' : ''}\n`);

let totalFotos = 0;
const falhas: string[] = [];

for (const v of ativos) {
  const linha = {
    slug: v.id,
    tipo: v.categoria === 'Moto' ? ('moto' as const) : ('carro' as const),
    categoria: v.categoria ?? null,
    marca: v.marca,
    modelo: v.modelo,
    versao: v.versao ?? null,
    ano_fabricacao: v.anoFabricacao,
    ano_modelo: v.anoModelo,
    km: v.km ?? null,
    cambio: v.cambio ?? null,
    combustivel: v.combustivel ?? null,
    cor: v.cor ?? null,
    portas: v.portas ?? null,
    preco: v.preco,
    preco_promocional: v.precoPromocional ?? null,
    opcionais: v.opcionais ?? [],
    observacao: v.observacao ?? null,
    destaque: v.destaque ?? false,
    aceita_troca: v.aceitaTroca ?? true,
    status: v.status ?? 'disponivel',
  };

  try {
    let id = '(teste)';
    if (!teste) {
      const { data, error } = await sb.from('veiculos').upsert(linha, { onConflict: 'slug' }).select('id').single();
      if (error) throw error;
      id = data.id;
    }

    for (const [ordem, nome] of v.fotos.entries()) {
      const bytes = readFileSync(new URL(nome, pastaFotos));
      const meta = await sharp(bytes).metadata();
      const ext = nome.split('.').pop()!.toLowerCase();
      const tipo = ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg';
      const caminho = `${id}/${nome.toLowerCase()}`;
      totalFotos++;
      if (teste) continue;
      const up = await sb.storage.from('veiculos').upload(caminho, bytes, { contentType: tipo, upsert: true, cacheControl: '31536000' });
      if (up.error) throw up.error;
      const { error } = await sb
        .from('veiculo_fotos')
        .upsert({ veiculo_id: id, caminho, ordem, largura: meta.width, altura: meta.height }, { onConflict: 'caminho' });
      if (error) throw error;
    }
    console.log(`✓ ${v.id} (${v.fotos.length} foto${v.fotos.length === 1 ? '' : 's'})`);
  } catch (e) {
    const msg = e instanceof Error ? e.message : JSON.stringify(e);
    falhas.push(`${v.id}: ${msg}`);
    console.log(`✗ ${v.id}: ${msg}`);
  }
}

console.log(`\nFotos: ${totalFotos}`);
if (!teste) {
  const { count } = await sb.from('veiculos').select('id', { count: 'exact', head: true });
  const { count: fotos } = await sb.from('veiculo_fotos').select('id', { count: 'exact', head: true });
  console.log(`No banco agora: ${count} veículos, ${fotos} fotos`);
}
if (falhas.length) {
  console.log(`\n${falhas.length} falha(s):\n${falhas.join('\n')}`);
  process.exit(1);
}
