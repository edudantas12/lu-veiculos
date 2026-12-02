/**
 * Elementos vetoriais da marca, redesenhados a partir do logo da Lu Veículos.
 * Usados no header, no Hero (animação), no favicon e nas imagens geradas (OG, placeholders).
 * TODO(cliente): se tiver o logo original em vetor (SVG/AI/CDR), substitua estes traços.
 */

/** Caixa de desenho da silhueta */
export const CARRO_VIEWBOX = '0 0 240 84';

/** Contorno lateral de um cupê, de frente para a direita, com caixas de roda. */
export const CARRO_PATH =
  'M14 66 C10 58 12 50 20 46 L46 40 C64 24 92 16 126 16 C146 16 160 22 176 34 L214 40 C226 42 232 48 232 58 L230 66 L206 66 A20 20 0 0 0 166 66 L78 66 A20 20 0 0 0 38 66 Z';

/** Linha das janelas (detalhe interno) */
export const JANELA_PATH = 'M62 40 C78 29 98 23 124 23 C142 23 154 28 166 36 Z';

function estrela(cx: number, cy: number, r: number): string {
  const pontos: string[] = [];
  for (let i = 0; i < 10; i++) {
    const raio = i % 2 === 0 ? r : r * 0.45;
    const ang = (Math.PI / 5) * i - Math.PI / 2;
    pontos.push(`${(cx + raio * Math.cos(ang)).toFixed(2)} ${(cy + raio * Math.sin(ang)).toFixed(2)}`);
  }
  return `M${pontos.join(' L')} Z`;
}

/** As 5 estrelas do logo, dentro da carroceria */
export const ESTRELAS_PATH = [95, 111, 127, 143, 159].map((x) => estrela(x, 52, 6)).join(' ');
