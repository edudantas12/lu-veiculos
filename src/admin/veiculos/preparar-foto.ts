/**
 * Preparação das fotos no celular: reduz para no máximo 1600 px (~300–450 KB) antes de enviar.
 *
 * Tenta, em ordem:
 *  1. reduzir com <img> + <canvas> (funciona na grande maioria dos celulares, inclusive iPhone);
 *  2. reduzir com a biblioteca browser-image-compression;
 *  3. enviar a foto original, se já for JPEG/PNG/WebP de até 5 MB.
 * Se nada der certo, o erro mostra o motivo exato (para conseguirmos ajudar).
 */
import imageCompression from 'browser-image-compression';

export interface FotoEdicao {
  /** chave estável para a lista */
  chave: string;
  /** foto que já está no banco */
  existente?: { id: string; caminho: string };
  /** foto nova, já comprimida, ainda não enviada */
  arquivo?: Blob;
  /** tipo do arquivo novo (normalmente image/jpeg) */
  tipo?: string;
  /** endereço para mostrar a miniatura */
  url: string;
  largura: number;
  altura: number;
}

export const MAX_FOTOS = 20;
const LADO_MAXIMO = 1600;
const TIPOS_ACEITOS = ['image/jpeg', 'image/png', 'image/webp'];
const LIMITE_ORIGINAL = 5 * 1024 * 1024;

function carregarImagem(arquivo: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(arquivo);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('o navegador não conseguiu abrir a imagem'));
    };
    img.src = url;
  });
}

async function reduzirComCanvas(arquivo: File): Promise<{ blob: Blob; largura: number; altura: number }> {
  const img = await carregarImagem(arquivo);
  const escala = Math.min(1, LADO_MAXIMO / Math.max(img.naturalWidth, img.naturalHeight));
  const largura = Math.max(1, Math.round(img.naturalWidth * escala));
  const altura = Math.max(1, Math.round(img.naturalHeight * escala));
  const canvas = document.createElement('canvas');
  canvas.width = largura;
  canvas.height = altura;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('canvas indisponível');
  ctx.fillStyle = '#fff'; // PNG com transparência vira fundo branco no JPEG
  ctx.fillRect(0, 0, largura, altura);
  ctx.drawImage(img, 0, 0, largura, altura);
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/jpeg', 0.82));
  if (!blob || blob.size < 1000) throw new Error('não foi possível gerar a foto reduzida');
  return { blob, largura, altura };
}

async function reduzirComBiblioteca(arquivo: File): Promise<{ blob: Blob; largura: number; altura: number }> {
  const blob = await imageCompression(arquivo, {
    maxWidthOrHeight: LADO_MAXIMO,
    maxSizeMB: 0.45,
    initialQuality: 0.82,
    fileType: 'image/jpeg',
    // sem "web worker": o worker da biblioteca baixaria código de outro site
    useWebWorker: false,
  });
  const img = await carregarImagem(blob);
  return { blob, largura: img.naturalWidth, altura: img.naturalHeight };
}

export async function prepararFoto(arquivo: File): Promise<FotoEdicao> {
  const nome = arquivo.name || 'foto';
  const ehHeic = /heic|heif/i.test(arquivo.type) || /\.(heic|heif)$/i.test(nome);
  if (arquivo.type && !arquivo.type.startsWith('image/') && !ehHeic) {
    throw new Error(`"${nome}" não é uma foto.`);
  }

  const falhas: string[] = [];
  for (const [rotulo, tentar] of [
    ['canvas', reduzirComCanvas],
    ['biblioteca', reduzirComBiblioteca],
  ] as const) {
    try {
      const r = await tentar(arquivo);
      return { chave: crypto.randomUUID(), arquivo: r.blob, tipo: 'image/jpeg', url: URL.createObjectURL(r.blob), largura: r.largura, altura: r.altura };
    } catch (e) {
      falhas.push(`${rotulo}: ${e instanceof Error ? e.message : String(e)}`);
    }
  }

  // Última tentativa: enviar a original, se for um formato aceito e não for grande demais
  if (TIPOS_ACEITOS.includes(arquivo.type) && arquivo.size <= LIMITE_ORIGINAL) {
    let medidas = { largura: 0, altura: 0 };
    try {
      const img = await carregarImagem(arquivo);
      medidas = { largura: img.naturalWidth, altura: img.naturalHeight };
    } catch {
      /* segue sem medidas */
    }
    if (medidas.largura > 0) {
      return { chave: crypto.randomUUID(), arquivo, tipo: arquivo.type, url: URL.createObjectURL(arquivo), ...medidas };
    }
  }

  if (ehHeic) {
    throw new Error(
      `A foto "${nome}" está no formato HEIC do iPhone e este navegador não consegue abri-la. ` +
        'No iPhone: Ajustes → Câmera → Formatos → "Mais Compatível", ou escolha a foto pelo app Fotos.',
    );
  }
  throw new Error(
    `Não consegui preparar a foto "${nome}" (${arquivo.type || 'tipo desconhecido'}, ${(arquivo.size / 1024 / 1024).toFixed(1)} MB). Detalhe: ${falhas.join(' | ')}`,
  );
}
