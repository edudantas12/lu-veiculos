/**
 * Gera as imagens da marca e as fotos ilustrativas dos carros de exemplo.
 *
 *   npm run gerar:imagens            → OG, ícones, "sem foto" (não sobrescreve fotos de carros)
 *   npm run gerar:imagens -- --exemplos → também cria fotos ilustrativas para carros sem foto
 *
 * Fotos reais NUNCA são sobrescritas: só cria arquivo de exemplo quando ele não existe.
 */
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { CARRO_PATH, ESTRELAS_PATH, JANELA_PATH } from '../src/lib/marca.ts';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const comExemplos = process.argv.includes('--exemplos');

const DOURADO = '#F5B700';
const FONTE = "Impact, 'Arial Black', 'Arial Narrow', sans-serif";

function esc(t) {
  return t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function carbono(id) {
  return `
    <pattern id="${id}" width="20" height="20" patternUnits="userSpaceOnUse">
      <rect width="20" height="20" fill="#0f0f11"/>
      <rect width="10" height="10" fill="#17171a"/>
      <rect x="10" y="10" width="10" height="10" fill="#17171a"/>
    </pattern>`;
}

/** Silhueta posicionada: x, y = canto superior esquerdo; largura em px */
function silhueta({ x, y, largura, traco = '#fff', espessura = 3.2, estrelas = DOURADO }) {
  const escala = largura / 240;
  return `
    <g transform="translate(${x} ${y}) scale(${escala})" fill="none" stroke-linejoin="round" stroke-linecap="round">
      <path d="${CARRO_PATH}" stroke="${traco}" stroke-width="${espessura}"/>
      <path d="${JANELA_PATH}" stroke="${traco}" stroke-width="${espessura * 0.6}" opacity="0.55"/>
      <path d="${ESTRELAS_PATH}" fill="${estrelas}" stroke="none"/>
    </g>`;
}

function salvar(svg, destino, formato, opcoes = {}) {
  mkdirSync(dirname(destino), { recursive: true });
  let img = sharp(Buffer.from(svg));
  img = formato === 'png' ? img.png() : img.jpeg({ quality: 86, mozjpeg: true, ...opcoes });
  return img.toFile(destino).then(() => console.log('✔', destino.replace(raiz, '.')));
}

// ---------- Imagem de compartilhamento (WhatsApp, Facebook) 1200×630 ----------
const og = `
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>${carbono('c')}
    <radialGradient id="luz" cx="0.7" cy="0.35" r="0.7">
      <stop offset="0" stop-color="${DOURADO}" stop-opacity="0.22"/>
      <stop offset="1" stop-color="${DOURADO}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#c)"/>
  <rect width="1200" height="630" fill="url(#luz)"/>
  ${silhueta({ x: 690, y: 330, largura: 470, espessura: 3.4 })}
  <g transform="skewX(-10)">
    <text x="120" y="250" font-family="${FONTE}" font-size="120" fill="#fff" letter-spacing="2">LU VEÍCULOS</text>
  </g>
  <rect x="80" y="290" width="120" height="8" fill="${DOURADO}"/>
  <text x="80" y="370" font-family="Arial, sans-serif" font-weight="700" font-size="44" fill="#fff">Compra • Venda • Troca</text>
  <text x="80" y="430" font-family="Arial, sans-serif" font-size="34" fill="#c9c9cf">Seminovos e usados em Orlândia-SP</text>
  <rect x="80" y="490" width="430" height="70" rx="35" fill="#25D366"/>
  <text x="295" y="536" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="30" fill="#062b14">(16) 99405-6975</text>
</svg>`;

// ---------- Ícone (apple-touch-icon / atalho na tela inicial) ----------
const icone = (tamanho) => `
<svg xmlns="http://www.w3.org/2000/svg" width="${tamanho}" height="${tamanho}" viewBox="0 0 180 180">
  <rect width="180" height="180" fill="#0b0b0c"/>
  ${silhueta({ x: 14, y: 40, largura: 152, espessura: 6 })}
  <g transform="skewX(-10)">
    <text x="108" y="150" text-anchor="middle" font-family="${FONTE}" font-size="40" fill="#fff">LU</text>
  </g>
</svg>`;

// ---------- Foto ilustrativa ----------
function placeholder(titulo, subtitulo, matiz) {
  return `
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="hsl(${matiz} 18% 26%)"/>
      <stop offset="1" stop-color="hsl(${matiz} 22% 10%)"/>
    </linearGradient>
    <radialGradient id="chao" cx="0.5" cy="0.82" r="0.5">
      <stop offset="0" stop-color="#000" stop-opacity="0.55"/>
      <stop offset="1" stop-color="#000" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="800" fill="url(#bg)"/>
  <ellipse cx="600" cy="500" rx="470" ry="44" fill="url(#chao)"/>
  ${silhueta({ x: 170, y: 250, largura: 860, espessura: 2.6 })}
  <text x="600" y="150" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="64" fill="#fff">${esc(titulo)}</text>
  <text x="600" y="210" text-anchor="middle" font-family="Arial, sans-serif" font-size="36" fill="#d4d4da">${esc(subtitulo)}</text>
  <rect x="440" y="690" width="320" height="54" rx="27" fill="#000" fill-opacity="0.45"/>
  <text x="600" y="726" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="24" letter-spacing="3" fill="${DOURADO}">FOTO ILUSTRATIVA</text>
</svg>`;
}

// ---------- Favicon SVG (aba do navegador) ----------
const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="12" fill="#0b0b0c"/>
  ${silhueta({ x: 3, y: 12, largura: 58, espessura: 9 })}
</svg>
`;
writeFileSync(join(raiz, 'public/favicon.svg'), favicon.replace(/\n\s*/g, ''));
console.log('✔ ./public/favicon.svg');

const tarefas = [
  salvar(og, join(raiz, 'public/og-image.jpg'), 'jpg'),
  salvar(icone(180), join(raiz, 'public/apple-touch-icon.png'), 'png'),
  salvar(icone(512), join(raiz, 'public/icon-512.png'), 'png'),
  salvar(placeholder('Foto em breve', 'Lu Veículos • Orlândia-SP', 220), join(raiz, 'src/assets/brand/sem-foto.jpg'), 'jpg'),
];

if (comExemplos) {
  const { veiculos } = await import('../src/data/veiculos.ts');
  veiculos.forEach((v, i) => {
    const arquivo = v.fotos[0];
    if (!arquivo) return;
    const destino = join(raiz, 'src/assets/veiculos', arquivo);
    if (existsSync(destino)) return; // nunca sobrescreve foto real
    const titulo = `${v.marca} ${v.modelo}`;
    const sub = `${v.versao ?? ''} ${v.anoModelo}`.trim();
    tarefas.push(salvar(placeholder(titulo, sub, (i * 47) % 360), destino, 'jpg', { quality: 80 }));
  });
}

await Promise.all(tarefas);
