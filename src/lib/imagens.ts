import type { ImageMetadata } from 'astro';
import semFoto from '../assets/brand/sem-foto.jpg';

/**
 * Todas as fotos de src/assets/veiculos/ ficam indexadas pelo nome do arquivo.
 * Assim, em src/data/veiculos.ts basta escrever  fotos: ['onix-2020-1.jpg'].
 */
const arquivos = import.meta.glob<{ default: ImageMetadata }>(
  '../assets/veiculos/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP}',
  { eager: true },
);

const porNome = new Map<string, ImageMetadata>(
  Object.entries(arquivos).map(([caminho, mod]) => [
    caminho.split('/').pop()!.toLowerCase(),
    mod.default,
  ]),
);

/** Retorna a foto otimizável. Falha o build com mensagem clara se o arquivo não existir. */
export function fotoVeiculo(nome: string | undefined, idVeiculo: string): ImageMetadata {
  if (!nome) return semFoto;
  const img = porNome.get(nome.trim().toLowerCase());
  if (!img) {
    throw new Error(
      `[estoque] A foto "${nome}" do veículo "${idVeiculo}" não foi encontrada em src/assets/veiculos/. ` +
        'Confira se o nome do arquivo em src/data/veiculos.ts está igual ao do arquivo (incluindo a extensão).',
    );
  }
  return img;
}
