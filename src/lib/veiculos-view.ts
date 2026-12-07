import { getImage } from 'astro:assets';
import type { ImageMetadata } from 'astro';
import type { Veiculo, VeiculoCard } from '../types/veiculo';
import { carregarEstoque } from './estoque-fonte';
import { formatAnos, formatKm, formatPreco } from './format';
import { fotoVeiculo } from './imagens';
import { buildWhatsAppUrl, mensagens } from './whatsapp';
import { empresa } from '../data/empresa';

const LARGURAS = [320, 480, 720];
const SIZES = '(min-width: 1024px) 360px, (min-width: 640px) 45vw, 85vw';

/** Uma foto pronta para <picture>: AVIF + WebP em vários tamanhos. */
export interface FotoOtimizada {
  src: string;
  srcsetWebp: string;
  srcsetAvif: string;
  width: number;
  height: number;
  alt: string;
}

/** Foto original: arquivo local (src/assets/veiculos) ou foto do banco (URL + medidas). */
type Origem = { src: ImageMetadata | string; width: number; height: number };

function origensDoVeiculo(v: Veiculo): Origem[] {
  if (v.fotosRemotas?.length) {
    return v.fotosRemotas.map((f) => ({ src: f.url, width: f.largura, height: f.altura }));
  }
  const nomes = v.fotos.length ? v.fotos : [undefined];
  return nomes.map((nome) => {
    const img = fotoVeiculo(nome, v.id);
    return { src: img, width: img.width, height: img.height };
  });
}

export async function otimizarFoto(
  origem: Origem,
  alt: string,
  { larguras = LARGURAS, sizes = SIZES }: { larguras?: number[]; sizes?: string } = {},
): Promise<FotoOtimizada> {
  const altura = (w: number) => Math.round((w * origem.height) / origem.width);
  const ws = larguras.filter((w) => w <= origem.width);
  if (ws.length === 0) ws.push(origem.width);
  const maior = ws[ws.length - 1];
  // Fotos remotas precisam das medidas originais informadas
  const base = typeof origem.src === 'string' ? { src: origem.src, width: origem.width, height: origem.height } : { src: origem.src };

  const [webp, avif] = await Promise.all([
    getImage({ ...base, widths: ws, format: 'webp', sizes, quality: 72 }),
    getImage({ ...base, widths: ws, format: 'avif', sizes, quality: 60 }),
  ]);
  return {
    src: webp.src,
    srcsetWebp: webp.srcSet.attribute,
    srcsetAvif: avif.srcSet.attribute,
    width: maior,
    height: altura(maior),
    alt,
  };
}

export function tituloVeiculo(v: Veiculo) {
  return [v.marca, v.modelo, v.versao].filter(Boolean).join(' ');
}

export function urlVeiculo(v: Veiculo) {
  return `/veiculos/${v.id}/`;
}

function altFoto(v: Veiculo, indice = 0) {
  const base = v.descricaoFoto || `${tituloVeiculo(v)} ${formatAnos(v.anoFabricacao, v.anoModelo)}${v.cor ? `, cor ${v.cor.toLowerCase()}` : ''}`;
  return indice === 0 ? base : `${base}, foto ${indice + 1}`;
}

/** Veículos que aparecem no site (sem os vendidos), com checagem de ids repetidos. */
export async function veiculosAtivos(): Promise<Veiculo[]> {
  const lista = await carregarEstoque();
  const vistos = new Set<string>();
  for (const v of lista) {
    if (vistos.has(v.id)) {
      throw new Error(`[estoque] O id "${v.id}" está repetido. Cada veículo precisa de um id diferente.`);
    }
    vistos.add(v.id);
  }
  return lista;
}

async function prepararUm(v: Veiculo): Promise<VeiculoCard> {
  const titulo = tituloVeiculo(v);
  const anos = formatAnos(v.anoFabricacao, v.anoModelo);
  const kmTexto = v.km != null ? formatKm(v.km) : 'Consulte';
  // Com empresa.mostrarPrecos = false, o preço do painel nunca aparece no site
  const preco = empresa.mostrarPrecos ? v.preco : null;
  const precoPromocional = empresa.mostrarPrecos ? v.precoPromocional : undefined;
  const precoFinal = precoPromocional ?? preco;
  const precoTexto = formatPreco(precoFinal);
  const foto = await otimizarFoto(origensDoVeiculo(v)[0], altFoto(v));

  return {
    id: v.id,
    dbId: v.dbId,
    url: urlVeiculo(v),
    marca: v.marca,
    nome: `${v.marca} ${v.modelo}`,
    titulo,
    versao: v.versao,
    anos,
    anoFabricacao: v.anoFabricacao,
    anoModelo: v.anoModelo,
    km: v.km ?? null,
    kmTexto,
    cambio: v.cambio,
    combustivel: v.combustivel,
    categoria: v.categoria,
    preco,
    precoFinal,
    precoTexto,
    precoAntigoTexto:
      precoPromocional != null && preco != null && precoPromocional < preco
        ? formatPreco(preco)
        : undefined,
    reservado: v.status === 'reservado',
    aceitaTroca: v.aceitaTroca ?? true,
    observacao: v.observacao,
    whatsappUrl: buildWhatsAppUrl(mensagens.interesseVeiculo({ titulo, anos, kmTexto, precoTexto, id: v.id })),
    foto,
  };
}

export async function prepararVeiculos(lista?: Veiculo[]): Promise<VeiculoCard[]> {
  return Promise.all((lista ?? (await veiculosAtivos())).map(prepararUm));
}

/** Todas as fotos de um veículo, em tamanho maior, para a galeria da página do veículo. */
export async function galeriaVeiculo(v: Veiculo): Promise<FotoOtimizada[]> {
  return Promise.all(
    origensDoVeiculo(v).map((o, i) =>
      otimizarFoto(o, altFoto(v, i), { larguras: [480, 800, 1200], sizes: '(min-width: 1024px) 720px, 100vw' }),
    ),
  );
}

export const SIZES_CARD = SIZES;
