/** Lista do estoque com busca e filtros (carro/moto e status). */
import { useEffect, useMemo, useState } from 'react';
import { supabase, urlPublicaFoto } from '../../lib/supabase/navegador';
import { ROTULO_STATUS, STATUS } from '../../lib/esquemas/veiculo';
import type { Tabela } from '../../lib/supabase/tipos-db';
import { Aviso, Carregando, Selo, Titulo, classeCampo, mensagemErro } from '../ui';

type Linha = Pick<Tabela<'veiculos'>, 'id' | 'slug' | 'tipo' | 'marca' | 'modelo' | 'versao' | 'ano_fabricacao' | 'ano_modelo' | 'status' | 'destaque' | 'atualizado_em'> & {
  veiculo_fotos: { caminho: string; ordem: number }[];
};

const COR_STATUS = { disponivel: 'verde', reservado: 'amarelo', vendido: 'cinza' } as const;

function semAcento(t: string) {
  return t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

export default function ListaVeiculos() {
  const [linhas, setLinhas] = useState<Linha[] | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [busca, setBusca] = useState('');
  const [tipo, setTipo] = useState<'' | 'carro' | 'moto'>('');
  const [status, setStatus] = useState<'' | 'ativos' | (typeof STATUS)[number]>('ativos');

  useEffect(() => {
    supabase()
      .from('veiculos')
      .select('id,slug,tipo,marca,modelo,versao,ano_fabricacao,ano_modelo,status,destaque,atualizado_em,veiculo_fotos(caminho,ordem)')
      .order('atualizado_em', { ascending: false })
      .then(({ data, error }) => {
        if (error) setErro(mensagemErro(error));
        else setLinhas(data as Linha[]);
      });
  }, []);

  const filtradas = useMemo(() => {
    if (!linhas) return [];
    const termos = semAcento(busca).split(/\s+/).filter(Boolean);
    return linhas.filter((l) => {
      if (tipo && l.tipo !== tipo) return false;
      if (status === 'ativos' && l.status === 'vendido') return false;
      if (status && status !== 'ativos' && l.status !== status) return false;
      const texto = semAcento(`${l.marca} ${l.modelo} ${l.versao ?? ''} ${l.ano_fabricacao} ${l.ano_modelo}`);
      return termos.every((t) => texto.includes(t));
    });
  }, [linhas, busca, tipo, status]);

  return (
    <div>
      <Titulo
        acao={
          <a href="#/estoque/novo" className="inline-flex min-h-12 items-center rounded-full bg-carbon-950 px-5 font-semibold text-white">
            + Cadastrar
          </a>
        }
      >
        Estoque
      </Titulo>

      <div className="space-y-3 rounded-2xl bg-white p-4 shadow-sm">
        <label className="sr-only" htmlFor="busca-estoque">Buscar veículo</label>
        <input
          id="busca-estoque"
          type="search"
          placeholder="Buscar: marca, modelo ou ano"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          className={classeCampo}
        />
        <div className="grid grid-cols-2 gap-2">
          <select aria-label="Tipo" value={tipo} onChange={(e) => setTipo(e.target.value as typeof tipo)} className={classeCampo}>
            <option value="">Carros e motos</option>
            <option value="carro">Só carros</option>
            <option value="moto">Só motos</option>
          </select>
          <select aria-label="Situação" value={status} onChange={(e) => setStatus(e.target.value as typeof status)} className={classeCampo}>
            <option value="ativos">No site (sem vendidos)</option>
            <option value="">Todos</option>
            {STATUS.map((s) => (
              <option key={s} value={s}>{ROTULO_STATUS[s]}</option>
            ))}
          </select>
        </div>
      </div>

      {erro && <div className="mt-4"><Aviso tipo="erro">{erro}</Aviso></div>}
      {!linhas && !erro && <Carregando />}
      {linhas && (
        <>
          <p className="mt-4 text-sm text-carbon-600" role="status">
            {filtradas.length} {filtradas.length === 1 ? 'veículo' : 'veículos'}
          </p>
          <ul className="mt-2 space-y-2">
            {filtradas.map((l) => {
              const capa = [...l.veiculo_fotos].sort((a, b) => a.ordem - b.ordem)[0];
              return (
                <li key={l.id}>
                  <a href={`#/estoque/${l.id}`} className="flex items-center gap-3 rounded-2xl bg-white p-2 pr-4 shadow-sm active:bg-black/5">
                    {capa ? (
                      <img src={urlPublicaFoto(capa.caminho)} alt="" loading="lazy" className="size-20 shrink-0 rounded-xl object-cover" />
                    ) : (
                      <span className="grid size-20 shrink-0 place-items-center rounded-xl bg-black/5 text-xs text-carbon-600">sem foto</span>
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold text-carbon-950">{l.marca} {l.modelo}</span>
                      <span className="block truncate text-sm text-carbon-600">
                        {l.versao ? `${l.versao} · ` : ''}
                        {l.ano_fabricacao === l.ano_modelo ? l.ano_modelo : `${l.ano_fabricacao}/${l.ano_modelo}`}
                      </span>
                      <span className="mt-1 flex gap-1.5">
                        <Selo cor={COR_STATUS[l.status]}>{ROTULO_STATUS[l.status]}</Selo>
                        {l.destaque && <Selo cor="azul">Destaque</Selo>}
                        {l.veiculo_fotos.length === 0 && <Selo cor="vermelho">Sem foto</Selo>}
                      </span>
                    </span>
                    <span aria-hidden="true" className="text-carbon-300">›</span>
                  </a>
                </li>
              );
            })}
          </ul>
          {filtradas.length === 0 && <p className="py-10 text-center text-carbon-600">Nenhum veículo encontrado.</p>}
        </>
      )}
    </div>
  );
}
