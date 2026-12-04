import { getImage } from 'astro:assets';
import { veiculos } from '../data/veiculos';
import type { Veiculo, VeiculoCard } from '../types/veiculo';
import { formatAnos, formatKm, formatPreco } from './format';
import { fotoVeiculo } from './imagens';
import { buildWhatsAppUrl, mensagens } from './whatsapp';

const LARGURAS = [320, 480, 720];
const SIZES = '(min-width: 1024px) 360px, (min-width: 640px) 45vw, 85vw';

/** Veículos que aparecem no site (sem os vendidos), com checagem de ids repetidos. */
export function veiculosAtivos(): Veiculo[] {
  const vistos = new Set<string>();
  for (const v of veiculos) {
    if (vistos.has(v.id)) {
      throw new Error(`[estoque] O id "${v.id}" está repetido em src/data/veiculos.ts. Cada carro precisa de um id diferente.`);
    }
    vistos.add(v.id);
  }
  return veiculos.filter((v) => (v.status ?? 'disponivel') !== 'vendido');
}

async function prepararUm(v: Veiculo): Promise<VeiculoCard> {
  const titulo = [v.marca, v.modelo, v.versao].filter(Boolean).join(' ');
  const anos = formatAnos(v.anoFabricacao, v.anoModelo);
  const kmTexto = v.km != null ? formatKm(v.km) : 'Consulte';
  const precoFinal = v.precoPromocional ?? v.preco;
  const precoTexto = formatPreco(precoFinal);

  const original = fotoVeiculo(v.fotos[0], v.id);
  const altura = (w: number) => Math.round((w * original.height) / original.width);
  const larguras = LARGURAS.filter((w) => w <= original.width);
  if (larguras.length === 0) larguras.push(original.width);
  const maior = larguras[larguras.length - 1];

  const [webp, avif] = await Promise.all([
    getImage({ src: original, widths: larguras, format: 'webp', sizes: SIZES, quality: 72 }),
    getImage({ src: original, widths: larguras, format: 'avif', sizes: SIZES, quality: 60 }),
  ]);

  const alt =
    v.descricaoFoto ||
    `${titulo} ${anos}${v.cor ? `, cor ${v.cor.toLowerCase()}` : ''}`;

  return {
    id: v.id,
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
    preco: v.preco,
    precoFinal,
    precoTexto,
    precoAntigoTexto:
      v.precoPromocional != null && v.preco != null && v.precoPromocional < v.preco
        ? formatPreco(v.preco)
        : undefined,
    reservado: v.status === 'reservado',
    aceitaTroca: v.aceitaTroca ?? true,
    observacao: v.observacao,
    whatsappUrl: buildWhatsAppUrl(
      mensagens.interesseVeiculo({ titulo, anos, kmTexto, precoTexto, id: v.id }),
    ),
    foto: {
      src: webp.src,
      srcsetWebp: webp.srcSet.attribute,
      srcsetAvif: avif.srcSet.attribute,
      width: maior,
      height: altura(maior),
      alt,
    },
  };
}

export async function prepararVeiculos(lista: Veiculo[] = veiculosAtivos()): Promise<VeiculoCard[]> {
  return Promise.all(lista.map(prepararUm));
}

export const SIZES_CARD = SIZES;
