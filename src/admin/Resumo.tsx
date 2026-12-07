/** Tela inicial: contatos da semana e do mês, contatos novos e veículos com mais interesse. */
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase/navegador';
import { Aviso, Carregando, Titulo, mensagemErro } from './ui';

interface Dados {
  semana: number;
  mes: number;
  novos: number;
  estoque: { disponivel: number; reservado: number };
  top: { id: string; nome: string; total: number }[];
}

function inicioDaSemana() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  const diaSemana = (d.getDay() + 6) % 7; // segunda = 0
  d.setDate(d.getDate() - diaSemana);
  return d;
}
function inicioDoMes() {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

export default function Resumo() {
  const [dados, setDados] = useState<Dados | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const sb = supabase();
        const contar = (desde?: Date, status?: 'novo') => {
          let q = sb.from('leads').select('id', { count: 'exact', head: true });
          if (desde) q = q.gte('criado_em', desde.toISOString());
          if (status) q = q.eq('status', status);
          return q;
        };
        const trintaDias = new Date(Date.now() - 30 * 864e5);
        const [semana, mes, novos, disp, res, interesse] = await Promise.all([
          contar(inicioDaSemana()),
          contar(inicioDoMes()),
          contar(undefined, 'novo'),
          sb.from('veiculos').select('id', { count: 'exact', head: true }).eq('status', 'disponivel'),
          sb.from('veiculos').select('id', { count: 'exact', head: true }).eq('status', 'reservado'),
          sb
            .from('leads')
            .select('veiculo_id, veiculos(marca, modelo, versao, ano_modelo)')
            .not('veiculo_id', 'is', null)
            .gte('criado_em', trintaDias.toISOString())
            .limit(5000),
        ]);
        for (const r of [semana, mes, novos, disp, res, interesse]) if (r.error) throw r.error;

        const contagem = new Map<string, { nome: string; total: number }>();
        for (const l of interesse.data ?? []) {
          const v = l.veiculos as unknown as { marca: string; modelo: string; versao: string | null; ano_modelo: number } | null;
          if (!l.veiculo_id || !v) continue;
          const atual = contagem.get(l.veiculo_id) ?? { nome: `${v.marca} ${v.modelo} ${v.versao ?? ''} ${v.ano_modelo}`.replace(/\s+/g, ' '), total: 0 };
          atual.total++;
          contagem.set(l.veiculo_id, atual);
        }
        setDados({
          semana: semana.count ?? 0,
          mes: mes.count ?? 0,
          novos: novos.count ?? 0,
          estoque: { disponivel: disp.count ?? 0, reservado: res.count ?? 0 },
          top: [...contagem.entries()].map(([id, v]) => ({ id, ...v })).sort((a, b) => b.total - a.total).slice(0, 5),
        });
      } catch (e) {
        setErro(mensagemErro(e));
      }
    })();
  }, []);

  if (erro) return <Aviso tipo="erro">{erro}</Aviso>;
  if (!dados) return <Carregando />;

  return (
    <div className="space-y-5">
      <Titulo>Resumo</Titulo>

      {dados.novos > 0 && (
        <a href="#/leads?status=novo" className="flex min-h-16 items-center justify-between rounded-2xl bg-gold-400 px-5 font-semibold text-carbon-950 shadow-sm">
          <span>
            {dados.novos} {dados.novos === 1 ? 'contato novo esperando resposta' : 'contatos novos esperando resposta'}
          </span>
          <span aria-hidden="true">→</span>
        </a>
      )}

      <div className="grid grid-cols-2 gap-3">
        <Numero rotulo="Contatos nesta semana" valor={dados.semana} />
        <Numero rotulo="Contatos neste mês" valor={dados.mes} />
        <Numero rotulo="Veículos disponíveis" valor={dados.estoque.disponivel} />
        <Numero rotulo="Veículos reservados" valor={dados.estoque.reservado} />
      </div>

      <section className="rounded-3xl bg-white p-5 shadow-sm">
        <h2 className="font-display text-2xl font-bold uppercase italic text-carbon-950">Mais procurados</h2>
        <p className="text-sm text-carbon-600">Veículos com mais contatos nos últimos 30 dias</p>
        {dados.top.length === 0 ? (
          <p className="mt-4 text-carbon-600">Ainda não há contatos ligados a veículos.</p>
        ) : (
          <ol className="mt-4 space-y-2">
            {dados.top.map((v, i) => (
              <li key={v.id}>
                <a href={`#/estoque/${v.id}`} className="flex min-h-12 items-center gap-3 rounded-xl px-2 hover:bg-black/5">
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-carbon-950 text-sm font-bold text-gold-400">{i + 1}</span>
                  <span className="flex-1 font-semibold text-carbon-900">{v.nome}</span>
                  <span className="text-sm text-carbon-600">
                    {v.total} {v.total === 1 ? 'contato' : 'contatos'}
                  </span>
                </a>
              </li>
            ))}
          </ol>
        )}
      </section>

      <a href="#/estoque/novo" className="flex min-h-14 items-center justify-center gap-2 rounded-full bg-carbon-950 font-semibold text-white">
        + Cadastrar veículo
      </a>
    </div>
  );
}

function Numero({ rotulo, valor }: { rotulo: string; valor: number }) {
  return (
    <div className="rounded-2xl bg-white p-4 shadow-sm">
      <p className="font-display text-4xl font-extrabold italic text-carbon-950">{valor}</p>
      <p className="text-sm text-carbon-600">{rotulo}</p>
    </div>
  );
}
