/** Detalhe do contato: dados do formulário, situação e observação. */
import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase/navegador';
import type { Enum, Tabela } from '../../lib/supabase/tipos-db';
import type { Aviso_ } from '../App';
import { Aviso, Botao, Campo, Carregando, Confirmar, Titulo, classeCampo, dataCurta, mensagemErro } from '../ui';
import { ROTULO_CAMPO, ROTULO_STATUS_LEAD, ROTULO_TIPO_LEAD, formatarTelefone, linkWhatsApp } from './rotulos';

type Lead = Tabela<'leads'> & { veiculos: { slug: string; status: Enum<'status_veiculo'> } | null };

export default function DetalheLead({ id, avisar }: { id: string; avisar: (a: Aviso_) => void }) {
  const [lead, setLead] = useState<Lead | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [status, setStatus] = useState<Enum<'status_lead'>>('novo');
  const [observacao, setObservacao] = useState('');
  const [salvando, setSalvando] = useState(false);
  const [confirmar, setConfirmar] = useState(false);

  useEffect(() => {
    supabase()
      .from('leads')
      .select('*, veiculos(slug, status)')
      .eq('id', id)
      .single()
      .then(({ data, error }) => {
        if (error || !data) return setErro(error ? mensagemErro(error) : 'Contato não encontrado.');
        const l = data as unknown as Lead;
        setLead(l);
        setStatus(l.status);
        setObservacao(l.observacao ?? '');
      });
  }, [id]);

  async function salvar() {
    setSalvando(true);
    const { error } = await supabase().from('leads').update({ status, observacao: observacao.trim() || null }).eq('id', id);
    setSalvando(false);
    if (error) return avisar({ tipo: 'erro', texto: mensagemErro(error) });
    avisar({ tipo: 'ok', texto: 'Contato atualizado.' });
    history.back();
  }

  async function excluir() {
    setSalvando(true);
    const { error } = await supabase().from('leads').delete().eq('id', id);
    setSalvando(false);
    setConfirmar(false);
    if (error) return avisar({ tipo: 'erro', texto: mensagemErro(error) });
    avisar({ tipo: 'ok', texto: 'Contato excluído.' });
    location.hash = '#/leads';
  }

  if (erro) return <Aviso tipo="erro">{erro}</Aviso>;
  if (!lead) return <Carregando />;

  const dados = Object.entries((lead.dados ?? {}) as Record<string, string>).filter(([k, v]) => v && k !== 'botao');

  return (
    <div className="space-y-5">
      <a href="#/leads" className="inline-flex min-h-11 items-center gap-1 font-semibold text-carbon-700">
        <span aria-hidden="true">←</span> Voltar aos contatos
      </a>
      <Titulo>{ROTULO_TIPO_LEAD[lead.tipo]}</Titulo>

      <section className="space-y-3 rounded-3xl bg-white p-5 shadow-sm">
        <Linha rotulo="Recebido">{dataCurta(lead.criado_em)} ({new Date(lead.criado_em).toLocaleString('pt-BR')})</Linha>
        {lead.nome && <Linha rotulo="Nome">{lead.nome}</Linha>}
        {lead.telefone && <Linha rotulo="Telefone">{formatarTelefone(lead.telefone)}</Linha>}
        {lead.veiculo_descricao && (
          <Linha rotulo={lead.tipo === 'avaliacao_troca' ? 'Quer o veículo' : 'Veículo'}>
            {lead.veiculo_descricao}
            {lead.veiculo_id && (
              <a href={`#/estoque/${lead.veiculo_id}`} className="ml-2 font-semibold text-gold-600 underline">abrir</a>
            )}
          </Linha>
        )}
        {dados.map(([k, v]) => (
          <Linha key={k} rotulo={ROTULO_CAMPO[k] ?? k}>{v}</Linha>
        ))}
        {lead.origem && <Linha rotulo="Página">{lead.origem}</Linha>}

        {lead.telefone ? (
          <a href={linkWhatsApp(lead.telefone)} target="_blank" rel="noopener" className="flex min-h-12 items-center justify-center rounded-full bg-whatsapp font-semibold text-whatsapp-ink">
            Chamar no WhatsApp
          </a>
        ) : (
          lead.tipo === 'interesse_veiculo' && (
            <p className="rounded-xl bg-paper p-3 text-sm text-carbon-700">
              Quem toca em "Tenho interesse" vai direto para o WhatsApp da loja: a conversa dessa pessoa está lá.
            </p>
          )
        )}
      </section>

      <section className="space-y-4 rounded-3xl bg-white p-5 shadow-sm">
        <fieldset>
          <legend className="mb-2 text-sm font-semibold text-carbon-900">Situação</legend>
          <div className="grid grid-cols-2 gap-1.5">
            {(Object.keys(ROTULO_STATUS_LEAD) as Enum<'status_lead'>[]).map((s) => (
              <label
                key={s}
                className={`flex min-h-12 cursor-pointer items-center justify-center rounded-xl font-semibold has-[:focus-visible]:outline has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-gold-400 ${status === s ? 'bg-carbon-950 text-white' : 'bg-paper text-carbon-700'}`}
              >
                <input type="radio" name="status" value={s} checked={status === s} onChange={() => setStatus(s)} className="sr-only" />
                {ROTULO_STATUS_LEAD[s]}
              </label>
            ))}
          </div>
        </fieldset>
        <Campo label="Observação" opcional>
          {(cid) => (
            <textarea id={cid} rows={4} maxLength={2000} value={observacao} onChange={(e) => setObservacao(e.target.value)} className={`${classeCampo} py-3`} placeholder="Ex.: ligou dia 05, vem ver o carro sábado." />
          )}
        </Campo>
        <Botao className="w-full" carregando={salvando} onClick={salvar}>Salvar</Botao>
      </section>

      <Botao variante="fantasma" className="w-full text-red-700" onClick={() => setConfirmar(true)}>Excluir contato</Botao>
      <Confirmar
        aberto={confirmar}
        titulo="Excluir contato?"
        texto="Esse contato será apagado de vez."
        botaoConfirmar="Sim, excluir"
        perigo
        carregando={salvando}
        onConfirmar={excluir}
        onCancelar={() => setConfirmar(false)}
      />
    </div>
  );
}

function Linha({ rotulo, children }: { rotulo: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-carbon-600">{rotulo}</p>
      <p className="whitespace-pre-line text-carbon-950">{children}</p>
    </div>
  );
}
