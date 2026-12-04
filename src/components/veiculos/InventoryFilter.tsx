import { useEffect, useId, useMemo, useState, type ReactNode } from 'react';
import type { VeiculoCard } from '../../types/veiculo';
import { buildWhatsAppUrl, mensagens } from '../../lib/whatsapp';
import VehicleCard, { IconeWhatsApp } from './VehicleCard';

interface Props {
  carros: VeiculoCard[];
  sizes: string;
  /** Quantos carros aparecem antes do botão "Ver mais" */
  porPagina?: number;
}

interface Filtros {
  marca: string;
  ano: string;
  cambio: string;
  categoria: string;
}

const VAZIO: Filtros = { marca: '', ano: '', cambio: '', categoria: '' };
const CHAVES_FILTRO = ['categoria', 'marca', 'ano', 'cambio'] as const;
const ROTULOS: Record<keyof Filtros, string> = { categoria: 'Tipo', marca: 'Marca', ano: 'Ano', cambio: 'Câmbio' };
const CAMBIOS: Record<string, string> = { manual: 'Manual', automatico: 'Automático', semiautomatico: 'Semiautomático' };
function textoFiltro(k: keyof Filtros, v: string) {
  if (k === 'cambio') return CAMBIOS[v] ?? v;
  if (k === 'categoria' && v === 'Moto') return 'Motos';
  return v;
}

function unicos<T>(lista: (T | undefined)[]): T[] {
  return [...new Set(lista.filter((x): x is T => x !== undefined))];
}

function Select(props: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  children: ReactNode;
}) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-xs font-semibold uppercase tracking-wide text-carbon-600">
        {props.label}
      </label>
      <select
        id={id}
        value={props.value}
        onChange={(e) => props.onChange(e.target.value)}
        className="min-h-12 w-full rounded-xl border border-carbon-300 bg-white px-3 text-base text-carbon-900 focus:border-gold-400"
      >
        {props.children}
      </select>
    </div>
  );
}

export default function InventoryFilter({ carros, sizes, porPagina = 12 }: Props) {
  const [filtros, setFiltros] = useState<Filtros>(VAZIO);
  const [limite, setLimite] = useState(porPagina);
  const [painelAberto, setPainelAberto] = useState(false);

  // Opções geradas a partir do próprio estoque
  const marcas = useMemo(() => unicos(carros.map((c) => c.marca)).sort((a, b) => a.localeCompare(b, 'pt-BR')), [carros]);
  const categorias = useMemo(() => unicos(carros.map((c) => c.categoria)).sort(), [carros]);
  const temSemi = useMemo(() => carros.some((c) => c.cambio === 'Semiautomático'), [carros]);
  const anos = useMemo(
    () => unicos(carros.flatMap((c) => [c.anoFabricacao, c.anoModelo])).sort((a, b) => b - a),
    [carros],
  );

  // Lê filtros da URL (ex.: link compartilhado ?marca=Fiat&categoria=SUV)
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const lido: Filtros = { ...VAZIO };
    for (const k of CHAVES_FILTRO) lido[k] = p.get(k) ?? '';
    if (JSON.stringify(lido) !== JSON.stringify(VAZIO)) setFiltros(lido);
  }, []);

  // Escreve filtros na URL sem recarregar a página
  function atualizar(parcial: Partial<Filtros>) {
    const novo = { ...filtros, ...parcial };
    setFiltros(novo);
    setLimite(porPagina);
    const url = new URL(window.location.href);
    for (const k of CHAVES_FILTRO) {
      if (novo[k]) url.searchParams.set(k, novo[k]);
      else url.searchParams.delete(k);
    }
    window.history.replaceState(null, '', url);
  }

  function limpar() {
    atualizar({ ...VAZIO });
  }

  const resultado = useMemo(() => {
    const ano = filtros.ano ? Number(filtros.ano) : 0;
    const AUTOMATICOS = ['Automático', 'Automatizado', 'CVT'];

    const lista = carros.filter((c) => {
      if (filtros.marca && c.marca !== filtros.marca) return false;
      if (filtros.categoria && c.categoria !== filtros.categoria) return false;
      // Ano exato: vale o ano de fabricação ou o ano do modelo (ex.: 2022/2023 aparece em 2022 e em 2023)
      if (ano && c.anoFabricacao !== ano && c.anoModelo !== ano) return false;
      if (filtros.cambio === 'manual' && c.cambio !== 'Manual') return false;
      if (filtros.cambio === 'automatico' && !(c.cambio && AUTOMATICOS.includes(c.cambio))) return false;
      if (filtros.cambio === 'semiautomatico' && c.cambio !== 'Semiautomático') return false;
      return true;
    });

    // Sempre do mais novo para o mais antigo
    return lista.sort((a, b) => b.anoModelo - a.anoModelo);
  }, [carros, filtros]);

  const ativos = CHAVES_FILTRO.filter((k) => filtros[k]).length;
  const visiveis = resultado.slice(0, limite);
  const restantes = resultado.length - visiveis.length;

  return (
    <div>
      {/* Barra de filtros */}
      <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5 sm:p-5">
        <div className="flex lg:hidden">
          <button
            type="button"
            onClick={() => setPainelAberto((v) => !v)}
            aria-expanded={painelAberto}
            aria-controls="painel-filtros"
            className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl border border-carbon-300 px-4 font-semibold text-carbon-900"
          >
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M4 6h16M7 12h10M10 18h4" />
            </svg>
            {painelAberto ? 'Fechar filtros' : 'Filtrar estoque'}
            {ativos > 0 && (
              <span className="grid size-6 place-items-center rounded-full bg-gold-400 text-xs font-bold text-carbon-950">
                {ativos}
              </span>
            )}
          </button>
        </div>

        <div
          id="painel-filtros"
          className={`${painelAberto ? 'grid' : 'hidden'} mt-4 grid-cols-2 gap-3 lg:mt-0 lg:grid lg:grid-cols-4`}
        >
          <Select label="Tipo" value={filtros.categoria} onChange={(v) => atualizar({ categoria: v })}>
            <option value="">Todos</option>
            {categorias.map((c) => (
              <option key={c} value={c}>
                {c === 'Moto' ? 'Motos' : c}
              </option>
            ))}
          </Select>
          <Select label="Marca" value={filtros.marca} onChange={(v) => atualizar({ marca: v })}>
            <option value="">Todas</option>
            {marcas.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </Select>
          <Select label="Ano" value={filtros.ano} onChange={(v) => atualizar({ ano: v })}>
            <option value="">Todos</option>
            {anos.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </Select>
          <Select label="Câmbio" value={filtros.cambio} onChange={(v) => atualizar({ cambio: v })}>
            <option value="">Todos</option>
            <option value="manual">Manual</option>
            <option value="automatico">Automático</option>
            {temSemi && <option value="semiautomatico">Semiautomático</option>}
          </Select>
        </div>
      </div>

      {/* Filtros ativos: ficam visíveis mesmo com o painel fechado, para não esquecer um filtro ligado */}
      {ativos > 0 && (
        <ul className="mt-4 flex flex-wrap gap-2" aria-label="Filtros ativos">
          {CHAVES_FILTRO.filter((k) => filtros[k]).map((k) => (
            <li key={k}>
              <button
                type="button"
                onClick={() => atualizar({ [k]: '' })}
                className="inline-flex min-h-10 items-center gap-2 rounded-full bg-carbon-950 px-4 text-sm font-semibold text-white"
                aria-label={`Remover filtro ${ROTULOS[k]}: ${textoFiltro(k, filtros[k])}`}
              >
                {ROTULOS[k]}: {textoFiltro(k, filtros[k])}
                <span aria-hidden="true" className="text-gold-400">✕</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {/* Contador */}
      <div className="mt-5 flex min-h-11 items-center justify-between gap-3">
        <p role="status" aria-live="polite" className="text-sm text-carbon-600">
          <strong className="text-carbon-950">{resultado.length}</strong>{' '}
          {resultado.length === 1 ? 'veículo encontrado' : 'veículos encontrados'}
        </p>
        {ativos > 0 && (
          <button
            type="button"
            onClick={limpar}
            className="min-h-11 rounded-lg px-3 text-sm font-semibold text-gold-600 underline-offset-4 hover:underline"
          >
            Limpar filtros
          </button>
        )}
      </div>

      {/* Resultados */}
      {resultado.length > 0 ? (
        <ul className="mt-2 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visiveis.map((c) => (
            <li key={c.id}>
              <VehicleCard carro={c} sizes={sizes} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-2 rounded-2xl border-2 border-dashed border-carbon-300 p-8 text-center">
          <p className="font-display text-2xl font-bold uppercase italic text-carbon-950">
            Não achou o veículo que procura?
          </p>
          <p className="mx-auto mt-2 max-w-md text-carbon-600">
            Conte pra gente o que você precisa que a gente ajuda a encontrar o veículo certo pra você.
          </p>
          <a
            href={buildWhatsAppUrl(mensagens.buscaPersonalizada)}
            target="_blank"
            rel="noopener"
            data-lead="busca-personalizada"
            className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-full bg-whatsapp px-6 font-semibold text-whatsapp-ink hover:bg-whatsapp-hover"
          >
            <IconeWhatsApp />
            Pedir pelo WhatsApp
          </a>
        </div>
      )}

      {restantes > 0 && (
        <div className="mt-8 text-center">
          <button
            type="button"
            onClick={() => setLimite((l) => l + porPagina)}
            className="inline-flex min-h-12 items-center gap-2 rounded-full border-2 border-carbon-950 px-7 font-semibold text-carbon-950 transition hover:bg-carbon-950 hover:text-white"
          >
            Ver mais veículos ({restantes})
          </button>
        </div>
      )}
    </div>
  );
}
