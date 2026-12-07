/** Lista de contatos vindos do site, com filtro por tipo e situação. */
import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase/navegador';
import type { Enum, Tabela } from '../../lib/supabase/tipos-db';
import { paramsRota } from '../App';
import { Aviso, Botao, Carregando, Selo, Titulo, classeCampo, dataCurta, mensagemErro } from '../ui';
import { COR_STATUS_LEAD, ROTULO_STATUS_LEAD, ROTULO_TIPO_LEAD, formatarTelefone } from './rotulos';

type Linha = Pick<Tabela<'leads'>, 'id' | 'tipo' | 'nome' | 'telefone' | 'veiculo_descricao' | 'status' | 'criado_em'>;
const POR_PAGINA = 40;

export default function ListaLeads() {
  const inicial = paramsRota();
  const [tipo, setTipo] = useState<'' | Enum<'tipo_lead'>>((inicial.get('tipo') as Enum<'tipo_lead'>) ?? '');
  const [status, setStatus] = useState<'' | Enum<'status_lead'>>((inicial.get('status') as Enum<'status_lead'>) ?? '');
  const [linhas, setLinhas] = useState<Linha[] | null>(null);
  const [temMais, setTemMais] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function carregar(deslocamento: number) {
    setCarregando(true);
    let q = supabase()
      .from('leads')
      .select('id,tipo,nome,telefone,veiculo_descricao,status,criado_em')
      .order('criado_em', { ascending: false })
      .range(deslocamento, deslocamento + POR_PAGINA - 1);
    if (tipo) q = q.eq('tipo', tipo);
    if (status) q = q.eq('status', status);
    const { data, error } = await q;
    setCarregando(false);
    if (error) {
      setErro(mensagemErro(error));
      return;
    }
    setLinhas((atual) => (deslocamento === 0 ? data : [...(atual ?? []), ...data]));
    setTemMais(data.length === POR_PAGINA);
  }

  useEffect(() => {
    setLinhas(null);
    carregar(0);
    // mantém o filtro no endereço (voltar da tela de detalhe preserva a lista filtrada)
    const p = new URLSearchParams();
    if (tipo) p.set('tipo', tipo);
    if (status) p.set('status', status);
    history.replaceState(null, '', `#/leads${p.size ? `?${p}` : ''}`);
  }, [tipo, status]);

  return (
    <div>
      <Titulo>Contatos</Titulo>
      <div className="grid grid-cols-2 gap-2 rounded-2xl bg-white p-4 shadow-sm">
        <select aria-label="Tipo de contato" value={tipo} onChange={(e) => setTipo(e.target.value as typeof tipo)} className={classeCampo}>
          <option value="">Todos os tipos</option>
          {Object.entries(ROTULO_TIPO_LEAD).map(([v, r]) => <option key={v} value={v}>{r}</option>)}
        </select>
        <select aria-label="Situação" value={status} onChange={(e) => setStatus(e.target.value as typeof status)} className={classeCampo}>
          <option value="">Todas as situações</option>
          {Object.entries(ROTULO_STATUS_LEAD).map(([v, r]) => <option key={v} value={v}>{r}</option>)}
        </select>
      </div>

      {erro && <div className="mt-4"><Aviso tipo="erro">{erro}</Aviso></div>}
      {!linhas && !erro && <Carregando />}
      {linhas && linhas.length === 0 && <p className="py-10 text-center text-carbon-600">Nenhum contato encontrado.</p>}
      {linhas && linhas.length > 0 && (
        <ul className="mt-4 space-y-2">
          {linhas.map((l) => (
            <li key={l.id}>
              <a href={`#/leads/${l.id}`} className="block rounded-2xl bg-white p-4 shadow-sm active:bg-black/5">
                <span className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-carbon-600">{ROTULO_TIPO_LEAD[l.tipo]}</span>
                  <Selo cor={COR_STATUS_LEAD[l.status]}>{ROTULO_STATUS_LEAD[l.status]}</Selo>
                </span>
                <span className="mt-1 block font-semibold text-carbon-950">
                  {l.nome || (l.tipo === 'interesse_veiculo' ? 'Visitante do site' : 'Sem nome')}
                  {l.telefone && <span className="font-normal text-carbon-700"> · {formatarTelefone(l.telefone)}</span>}
                </span>
                {l.veiculo_descricao && <span className="block truncate text-sm text-carbon-700">{l.veiculo_descricao}</span>}
                <span className="mt-1 block text-xs text-carbon-600">{dataCurta(l.criado_em)}</span>
              </a>
            </li>
          ))}
        </ul>
      )}
      {temMais && (
        <Botao variante="secundario" className="mt-4 w-full" carregando={carregando} onClick={() => carregar(linhas?.length ?? 0)}>
          Carregar mais
        </Botao>
      )}
    </div>
  );
}
