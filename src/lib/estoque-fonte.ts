/**
 * De onde vem o estoque na hora de gerar o site.
 *
 * - Com PUBLIC_SUPABASE_URL e PUBLIC_SUPABASE_ANON_KEY configuradas: lê do banco (Supabase),
 *   apenas os veículos que o público pode ver (as regras de segurança do banco garantem isso).
 * - Sem elas: usa o arquivo src/data/veiculos.ts (como era antes do painel).
 *
 * Se o banco estiver configurado mas falhar, a publicação PARA com erro: assim a Vercel mantém
 * no ar a versão anterior do site, em vez de publicar um estoque vazio.
 */
import { veiculos as veiculosArquivo } from '../data/veiculos';
import type { Veiculo } from '../types/veiculo';
import type { Database } from './supabase/tipos-db';

type LinhaVeiculo = Database['public']['Tables']['veiculos']['Row'] & {
  veiculo_fotos: Pick<Database['public']['Tables']['veiculo_fotos']['Row'], 'caminho' | 'ordem' | 'largura' | 'altura'>[];
};

const URL_SUPABASE = import.meta.env.PUBLIC_SUPABASE_URL as string | undefined;
const CHAVE_PUBLICA = import.meta.env.PUBLIC_SUPABASE_ANON_KEY as string | undefined;

export const estoqueNoBanco = Boolean(URL_SUPABASE && CHAVE_PUBLICA);

/** Endereço público de uma foto do bucket "veiculos". */
export function urlFoto(caminho: string): string {
  return `${URL_SUPABASE}/storage/v1/object/public/veiculos/${caminho.split('/').map(encodeURIComponent).join('/')}`;
}

function converter(l: LinhaVeiculo): Veiculo {
  const fotos = [...l.veiculo_fotos].sort((a, b) => a.ordem - b.ordem);
  return {
    id: l.slug,
    dbId: l.id,
    marca: l.marca,
    modelo: l.modelo,
    versao: l.versao ?? undefined,
    anoFabricacao: l.ano_fabricacao,
    anoModelo: l.ano_modelo,
    km: l.km ?? undefined,
    cambio: l.cambio ?? undefined,
    combustivel: l.combustivel ?? undefined,
    categoria: l.categoria ?? (l.tipo === 'moto' ? 'Moto' : undefined),
    cor: l.cor ?? undefined,
    portas: l.portas ?? undefined,
    preco: l.preco,
    precoPromocional: l.preco_promocional ?? undefined,
    fotos: [],
    fotosRemotas: fotos
      .filter((f) => f.largura && f.altura)
      .map((f) => ({ url: urlFoto(f.caminho), largura: f.largura!, altura: f.altura! })),
    destaque: l.destaque,
    status: l.status,
    opcionais: l.opcionais,
    observacao: l.observacao ?? undefined,
    descricao: l.descricao ?? undefined,
    aceitaTroca: l.aceita_troca,
  };
}

let cache: Promise<Veiculo[]> | undefined;

async function lerDoBanco(): Promise<Veiculo[]> {
  const campos =
    'id,slug,tipo,categoria,marca,modelo,versao,ano_fabricacao,ano_modelo,km,cambio,combustivel,cor,portas,' +
    'preco,preco_promocional,descricao,opcionais,observacao,destaque,aceita_troca,status,vendido_em,criado_em,atualizado_em,' +
    'veiculo_fotos(caminho,ordem,largura,altura)';
  const url = `${URL_SUPABASE}/rest/v1/veiculos?select=${encodeURIComponent(campos)}&status=in.(disponivel,reservado)`;
  const resp = await fetch(url, { headers: { apikey: CHAVE_PUBLICA!, Authorization: `Bearer ${CHAVE_PUBLICA}` } });
  if (!resp.ok) {
    throw new Error(`[estoque] Não consegui ler o estoque do Supabase (${resp.status}): ${await resp.text()}`);
  }
  const linhas = (await resp.json()) as LinhaVeiculo[];
  return linhas.map(converter);
}

/** Todos os veículos que podem aparecer no site (sem os vendidos). */
export function carregarEstoque(): Promise<Veiculo[]> {
  cache ??= estoqueNoBanco
    ? lerDoBanco()
    : Promise.resolve(veiculosArquivo.filter((v) => (v.status ?? 'disponivel') !== 'vendido'));
  return cache;
}
