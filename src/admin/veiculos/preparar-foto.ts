/** Preparação das fotos no celular: reduz para no máximo 1600 px e ~450 KB antes de enviar. */
import imageCompression from 'browser-image-compression';

export interface FotoEdicao {
  /** chave estável para a lista */
  chave: string;
  /** foto que já está no banco */
  existente?: { id: string; caminho: string };
  /** foto nova, já comprimida, ainda não enviada */
  arquivo?: Blob;
  /** endereço para mostrar a miniatura */
  url: string;
  largura: number;
  altura: number;
}

export const MAX_FOTOS = 20;

export async function prepararFoto(arquivo: File): Promise<FotoEdicao> {
  if (/heic|heif/i.test(arquivo.type) || /\.(heic|heif)$/i.test(arquivo.name)) {
    throw new Error(
      `A foto "${arquivo.name}" está no formato HEIC do iPhone. Escolha a foto pela galeria em "Fotos" ou ajuste a câmera para "Mais compatível".`,
    );
  }
  if (!arquivo.type.startsWith('image/')) throw new Error(`"${arquivo.name}" não é uma foto.`);

  const comprimida = await imageCompression(arquivo, {
    maxWidthOrHeight: 1600,
    maxSizeMB: 0.45,
    initialQuality: 0.82,
    fileType: 'image/jpeg',
    // sem "web worker": o worker da biblioteca baixaria código de outro site
    useWebWorker: false,
  });
  const bitmap = await createImageBitmap(comprimida);
  const medidas = { largura: bitmap.width, altura: bitmap.height };
  bitmap.close();
  return {
    chave: crypto.randomUUID(),
    arquivo: comprimida,
    url: URL.createObjectURL(comprimida),
    ...medidas,
  };
}
