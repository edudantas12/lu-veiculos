/** Cadastrar / editar veículo, com fotos, situação e exclusão. */
import { useEffect, useState, type ReactNode } from 'react';
import { supabase, urlPublicaFoto } from '../../lib/supabase/navegador';
import {
  CAMBIOS,
  CATEGORIAS_CARRO,
  COMBUSTIVEIS,
  ROTULO_STATUS,
  STATUS,
  esquemaFormVeiculo,
  gerarSlug,
  type EntradaFormVeiculo,
} from '../../lib/esquemas/veiculo';
import { irPara, type Aviso_ } from '../App';
import { publicarSite } from '../publicar';
import { Aviso, Botao, Campo, Carregando, Confirmar, Titulo, classeCampo, mensagemErro } from '../ui';
import Fotos from './Fotos';
import type { FotoEdicao } from './preparar-foto';

interface Props {
  /** null = cadastro novo */
  id: string | null;
  avisar: (a: Aviso_) => void;
}

const MARCAS = ['Chevrolet', 'Fiat', 'Ford', 'Honda', 'Hyundai', 'Jeep', 'Kia', 'Mitsubishi', 'Nissan', 'Peugeot', 'Renault', 'Toyota', 'Volkswagen', 'Yamaha'];

const VAZIO: EntradaFormVeiculo = {
  tipo: 'carro',
  categoria: '',
  marca: '',
  modelo: '',
  versao: '',
  ano_fabricacao: '',
  ano_modelo: '',
  km: '',
  cambio: '',
  combustivel: '',
  cor: '',
  portas: '',
  preco: '',
  descricao: '',
  opcionais: '',
  observacao: '',
  destaque: false,
  aceita_troca: true,
  status: 'disponivel',
};

const anoAtual = new Date().getFullYear();
const ANOS = Array.from({ length: anoAtual + 2 - 1970 + 1 }, (_, i) => anoAtual + 2 - i);

export default function FormVeiculo({ id, avisar }: Props) {
  const [valores, setValores] = useState<EntradaFormVeiculo>(VAZIO);
  const [fotos, setFotos] = useState<FotoEdicao[]>([]);
  const [fotosOriginais, setFotosOriginais] = useState<FotoEdicao[]>([]);
  const [carregado, setCarregado] = useState(id === null);
  const [erroCarga, setErroCarga] = useState<string | null>(null);
  const [erros, setErros] = useState<Record<string, string>>({});
  const [salvando, setSalvando] = useState<string | null>(null);
  const [confirmarExclusao, setConfirmarExclusao] = useState(false);
  const [slug, setSlug] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    supabase()
      .from('veiculos')
      .select('*, veiculo_fotos(id, caminho, ordem, largura, altura)')
      .eq('id', id)
      .single()
      .then(({ data, error }) => {
        if (error || !data) {
          setErroCarga(error ? mensagemErro(error) : 'Veículo não encontrado.');
          return;
        }
        const t = (v: string | number | null) => (v == null ? '' : String(v));
        setValores({
          tipo: data.tipo,
          categoria: data.categoria && data.categoria !== 'Moto' ? data.categoria : '',
          marca: data.marca,
          modelo: data.modelo,
          versao: t(data.versao),
          ano_fabricacao: t(data.ano_fabricacao),
          ano_modelo: t(data.ano_modelo),
          km: data.km != null ? data.km.toLocaleString('pt-BR') : '',
          cambio: t(data.cambio),
          combustivel: t(data.combustivel),
          cor: t(data.cor),
          portas: t(data.portas),
          preco: data.preco != null ? Math.round(data.preco).toLocaleString('pt-BR') : '',
          descricao: t(data.descricao),
          opcionais: data.opcionais.join('\n'),
          observacao: t(data.observacao),
          destaque: data.destaque,
          aceita_troca: data.aceita_troca,
          status: data.status,
        });
        setSlug(data.slug);
        const lista: FotoEdicao[] = [...data.veiculo_fotos]
          .sort((a, b) => a.ordem - b.ordem)
          .map((f) => ({
            chave: f.id,
            existente: { id: f.id, caminho: f.caminho },
            url: urlPublicaFoto(f.caminho),
            largura: f.largura ?? 0,
            altura: f.altura ?? 0,
          }));
        setFotos(lista);
        setFotosOriginais(lista);
        setCarregado(true);
      });
  }, [id]);

  function mudar<K extends keyof EntradaFormVeiculo>(campo: K, valor: EntradaFormVeiculo[K]) {
    setValores((v) => ({ ...v, [campo]: valor }));
    if (erros[campo as string]) setErros((e) => ({ ...e, [campo as string]: '' }));
  }

  async function salvar(e: React.FormEvent) {
    e.preventDefault();
    const r = esquemaFormVeiculo.safeParse(valores);
    if (!r.success) {
      const novos: Record<string, string> = {};
      for (const issue of r.error.issues) novos[String(issue.path[0])] ??= issue.message;
      setErros(novos);
      avisar({ tipo: 'erro', texto: 'Confira os campos marcados em vermelho.' });
      document.querySelector('[aria-invalid="true"]')?.scrollIntoView({ block: 'center' });
      return;
    }
    const dados = r.data;
    const sb = supabase();
    try {
      setSalvando('Salvando dados…');
      let veiculoId = id;
      if (!veiculoId) {
        const base = gerarSlug([dados.marca, dados.modelo, dados.versao, dados.ano_modelo]) || 'veiculo';
        for (let tentativa = 1; ; tentativa++) {
          const s = tentativa === 1 ? base : `${base}-${tentativa}`;
          const { data, error } = await sb.from('veiculos').insert({ ...dados, slug: s }).select('id').single();
          if (!error) {
            veiculoId = data.id;
            break;
          }
          if (error.code !== '23505' || tentativa >= 20) throw error;
        }
      } else {
        const { error } = await sb.from('veiculos').update(dados).eq('id', veiculoId);
        if (error) throw error;
      }

      // Fotos removidas
      const ficaram = new Set(fotos.filter((f) => f.existente).map((f) => f.existente!.id));
      const removidas = fotosOriginais.filter((f) => !ficaram.has(f.existente!.id));
      if (removidas.length) {
        setSalvando('Removendo fotos…');
        const { error } = await sb.from('veiculo_fotos').delete().in('id', removidas.map((f) => f.existente!.id));
        if (error) throw error;
        await sb.storage.from('veiculos').remove(removidas.map((f) => f.existente!.caminho));
      }

      // Fotos novas e ordem
      const novas = fotos.filter((f) => f.arquivo);
      let enviadas = 0;
      for (let ordem = 0; ordem < fotos.length; ordem++) {
        const f = fotos[ordem];
        if (f.arquivo) {
          enviadas++;
          setSalvando(`Enviando foto ${enviadas} de ${novas.length}…`);
          const tipo = f.tipo ?? 'image/jpeg';
          const ext = tipo === 'image/png' ? 'png' : tipo === 'image/webp' ? 'webp' : 'jpg';
          const caminho = `${veiculoId}/${crypto.randomUUID()}.${ext}`;
          const up = await sb.storage.from('veiculos').upload(caminho, f.arquivo, { contentType: tipo, cacheControl: '31536000' });
          if (up.error) throw new Error(`não foi possível enviar a foto ${enviadas}: ${up.error.message}`);
          const { error } = await sb.from('veiculo_fotos').insert({ veiculo_id: veiculoId!, caminho, ordem, largura: f.largura, altura: f.altura });
          if (error) throw error;
        } else {
          const original = fotosOriginais.findIndex((o) => o.existente!.id === f.existente!.id);
          if (original !== ordem) {
            const { error } = await sb.from('veiculo_fotos').update({ ordem }).eq('id', f.existente!.id);
            if (error) throw error;
          }
        }
      }

      setSalvando('Atualizando o site…');
      const pub = await publicarSite();
      avisar({
        tipo: 'ok',
        texto:
          pub === 'ok'
            ? 'Salvo! O site será atualizado em cerca de 2 minutos.'
            : 'Salvo no painel, mas não consegui atualizar o site agora. Ele será atualizado na próxima alteração.',
      });
      irPara('estoque');
    } catch (err) {
      avisar({ tipo: 'erro', texto: mensagemErro(err) });
    } finally {
      setSalvando(null);
    }
  }

  async function excluir() {
    if (!id) return;
    setSalvando('Excluindo…');
    try {
      const sb = supabase();
      const { error } = await sb.from('veiculos').delete().eq('id', id);
      if (error) throw error;
      // Apaga a pasta inteira do veículo no armazenamento (inclusive arquivos de envios interrompidos)
      const { data: arquivos } = await sb.storage.from('veiculos').list(id, { limit: 1000 });
      const caminhos = [...new Set([...fotosOriginais.map((f) => f.existente!.caminho), ...(arquivos ?? []).map((a) => `${id}/${a.name}`)])];
      if (caminhos.length) await sb.storage.from('veiculos').remove(caminhos);
      await publicarSite();
      avisar({ tipo: 'ok', texto: 'Veículo excluído. O site será atualizado em cerca de 2 minutos.' });
      irPara('estoque');
    } catch (err) {
      avisar({ tipo: 'erro', texto: mensagemErro(err) });
    } finally {
      setSalvando(null);
      setConfirmarExclusao(false);
    }
  }

  if (erroCarga) return <Aviso tipo="erro">{erroCarga}</Aviso>;
  if (!carregado) return <Carregando />;

  const moto = valores.tipo === 'moto';
  const texto = (campo: keyof EntradaFormVeiculo) => String(valores[campo] ?? '');

  return (
    <form onSubmit={salvar} noValidate className="space-y-5">
      <a href="#/estoque" className="inline-flex min-h-11 items-center gap-1 font-semibold text-carbon-700">
        <span aria-hidden="true">←</span> Voltar ao estoque
      </a>
      <Titulo>{id ? 'Editar veículo' : 'Cadastrar veículo'}</Titulo>

      <Bloco titulo="Situação">
        <Segmentado
          rotulo="Situação do veículo"
          opcoes={STATUS.map((s) => ({ valor: s, rotulo: ROTULO_STATUS[s] }))}
          valor={valores.status}
          onChange={(v) => mudar('status', v as EntradaFormVeiculo['status'])}
        />
        <p className="mt-2 text-sm text-carbon-600">
          {valores.status === 'vendido'
            ? 'Vendido não aparece no site, mas continua aqui no painel.'
            : valores.status === 'reservado'
              ? 'Aparece no site com o selo "Reservado".'
              : 'Aparece no site normalmente.'}
        </p>
      </Bloco>

      <Bloco titulo="Fotos">
        <Fotos fotos={fotos} onChange={setFotos} />
      </Bloco>

      <Bloco titulo="Dados do veículo">
        <Segmentado
          rotulo="Tipo"
          opcoes={[{ valor: 'carro', rotulo: 'Carro' }, { valor: 'moto', rotulo: 'Moto' }]}
          valor={valores.tipo}
          onChange={(v) => mudar('tipo', v as 'carro' | 'moto')}
        />
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {!moto && (
            <Campo label="Categoria" opcional erro={erros.categoria}>
              {(cid, a) => (
                <select id={cid} {...a} value={texto('categoria')} onChange={(e) => mudar('categoria', e.target.value)} className={classeCampo}>
                  <option value="">Escolha</option>
                  {CATEGORIAS_CARRO.map((c) => <option key={c}>{c}</option>)}
                </select>
              )}
            </Campo>
          )}
          <Campo label="Marca" erro={erros.marca}>
            {(cid, a) => (
              <>
                <input id={cid} {...a} list="marcas" value={texto('marca')} onChange={(e) => mudar('marca', e.target.value)} className={classeCampo} placeholder="Ex.: Toyota" autoCapitalize="words" />
                <datalist id="marcas">{MARCAS.map((m) => <option key={m} value={m} />)}</datalist>
              </>
            )}
          </Campo>
          <Campo label="Modelo" erro={erros.modelo}>
            {(cid, a) => <input id={cid} {...a} value={texto('modelo')} onChange={(e) => mudar('modelo', e.target.value)} className={classeCampo} placeholder="Ex.: Corolla" />}
          </Campo>
          <Campo label="Versão" opcional erro={erros.versao}>
            {(cid, a) => <input id={cid} {...a} value={texto('versao')} onChange={(e) => mudar('versao', e.target.value)} className={classeCampo} placeholder="Ex.: XEi 2.0 Flex" />}
          </Campo>
          <Campo label="Ano de fabricação" erro={erros.ano_fabricacao}>
            {(cid, a) => (
              <select
                id={cid}
                {...a}
                value={texto('ano_fabricacao')}
                onChange={(e) => {
                  mudar('ano_fabricacao', e.target.value);
                  if (!valores.ano_modelo) mudar('ano_modelo', e.target.value);
                }}
                className={classeCampo}
              >
                <option value="">Escolha</option>
                {ANOS.slice(1).map((ano) => <option key={ano}>{ano}</option>)}
              </select>
            )}
          </Campo>
          <Campo label="Ano do modelo" erro={erros.ano_modelo}>
            {(cid, a) => (
              <select id={cid} {...a} value={texto('ano_modelo')} onChange={(e) => mudar('ano_modelo', e.target.value)} className={classeCampo}>
                <option value="">Escolha</option>
                {ANOS.map((ano) => <option key={ano}>{ano}</option>)}
              </select>
            )}
          </Campo>
          <Campo label="Quilometragem" opcional erro={erros.km}>
            {(cid, a) => (
              <input
                id={cid}
                {...a}
                inputMode="numeric"
                value={texto('km')}
                onChange={(e) => {
                  const d = e.target.value.replace(/\D/g, '').slice(0, 7);
                  mudar('km', d ? Number(d).toLocaleString('pt-BR') : '');
                }}
                className={classeCampo}
                placeholder="Ex.: 45.000"
              />
            )}
          </Campo>
          <Campo label="Câmbio" opcional erro={erros.cambio}>
            {(cid, a) => (
              <select id={cid} {...a} value={texto('cambio')} onChange={(e) => mudar('cambio', e.target.value)} className={classeCampo}>
                <option value="">Não informar</option>
                {CAMBIOS.map((c) => <option key={c}>{c}</option>)}
              </select>
            )}
          </Campo>
          <Campo label="Combustível" opcional erro={erros.combustivel}>
            {(cid, a) => (
              <select id={cid} {...a} value={texto('combustivel')} onChange={(e) => mudar('combustivel', e.target.value)} className={classeCampo}>
                <option value="">Não informar</option>
                {COMBUSTIVEIS.map((c) => <option key={c}>{c}</option>)}
              </select>
            )}
          </Campo>
          <Campo label="Cor" opcional erro={erros.cor}>
            {(cid, a) => <input id={cid} {...a} value={texto('cor')} onChange={(e) => mudar('cor', e.target.value)} className={classeCampo} placeholder="Ex.: Prata" />}
          </Campo>
          {!moto && (
            <Campo label="Portas" opcional erro={erros.portas}>
              {(cid, a) => (
                <select id={cid} {...a} value={texto('portas')} onChange={(e) => mudar('portas', e.target.value)} className={classeCampo}>
                  <option value="">Não informar</option>
                  {[2, 3, 4, 5].map((p) => <option key={p}>{p}</option>)}
                </select>
              )}
            </Campo>
          )}
          <Campo label="Preço" opcional erro={erros.preco} dica="Só para controle interno: o site não mostra preços.">
            {(cid, a) => (
              <input
                id={cid}
                {...a}
                inputMode="numeric"
                value={texto('preco')}
                onChange={(e) => {
                  const d = e.target.value.replace(/\D/g, '').slice(0, 8);
                  mudar('preco', d ? Number(d).toLocaleString('pt-BR') : '');
                }}
                className={classeCampo}
                placeholder="Ex.: 89.900"
              />
            )}
          </Campo>
        </div>
      </Bloco>

      <Bloco titulo="Descrição e opcionais">
        <div className="grid gap-4">
          <Campo label="Descrição" opcional erro={erros.descricao} dica="Aparece na página do veículo.">
            {(cid, a) => <textarea id={cid} {...a} rows={4} maxLength={3000} value={texto('descricao')} onChange={(e) => mudar('descricao', e.target.value)} className={`${classeCampo} py-3`} placeholder="Ex.: Revisado, pneus novos, manual e chave reserva." />}
          </Campo>
          <Campo label="Opcionais" opcional erro={erros.opcionais} dica="Um por linha.">
            {(cid, a) => <textarea id={cid} {...a} rows={5} value={texto('opcionais')} onChange={(e) => mudar('opcionais', e.target.value)} className={`${classeCampo} py-3`} placeholder={'Ar-condicionado\nDireção elétrica\nCentral multimídia'} />}
          </Campo>
          <Campo label="Selo curto" opcional erro={erros.observacao} dica='Aparece no card. Ex.: "Único dono", "Baixa km".'>
            {(cid, a) => <input id={cid} {...a} maxLength={120} value={texto('observacao')} onChange={(e) => mudar('observacao', e.target.value)} className={classeCampo} />}
          </Campo>
          <Chave rotulo="Aceita troca" ligado={valores.aceita_troca} onChange={(v) => mudar('aceita_troca', v)} />
          <Chave rotulo="Destaque" ligado={valores.destaque} onChange={(v) => mudar('destaque', v)} />
        </div>
      </Bloco>

      {slug && valores.status !== 'vendido' && (
        <a href={`/veiculos/${slug}/`} target="_blank" rel="noopener" className="block text-center text-sm font-semibold text-gold-600 underline">
          Ver a página deste veículo no site
        </a>
      )}

      <div className="sticky bottom-20 z-20 rounded-full bg-[#efefec]/90 py-2 backdrop-blur">
        <Botao type="submit" className="w-full text-lg" carregando={Boolean(salvando)}>
          {salvando ?? 'Salvar'}
        </Botao>
      </div>

      {id && (
        <Botao variante="fantasma" className="w-full text-red-700" onClick={() => setConfirmarExclusao(true)}>
          Excluir veículo
        </Botao>
      )}

      <Confirmar
        aberto={confirmarExclusao}
        titulo="Excluir veículo?"
        texto={
          <>
            <p>O veículo e todas as fotos serão apagados de vez. Os contatos ligados a ele continuam na lista.</p>
            <p className="mt-2">Se ele foi vendido, prefira mudar a situação para <strong>Vendido</strong>.</p>
          </>
        }
        botaoConfirmar="Sim, excluir"
        perigo
        carregando={salvando === 'Excluindo…'}
        onConfirmar={excluir}
        onCancelar={() => setConfirmarExclusao(false)}
      />
    </form>
  );
}

function Bloco({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section className="rounded-3xl bg-white p-4 shadow-sm sm:p-6">
      <h2 className="mb-3 font-display text-2xl font-bold uppercase italic text-carbon-950">{titulo}</h2>
      {children}
    </section>
  );
}

function Segmentado(props: { rotulo: string; opcoes: { valor: string; rotulo: string }[]; valor: string; onChange: (v: string) => void }) {
  return (
    <div role="radiogroup" aria-label={props.rotulo} className="grid auto-cols-fr grid-flow-col gap-1.5 rounded-2xl bg-paper p-1.5">
      {props.opcoes.map((o) => {
        const ativo = o.valor === props.valor;
        return (
          <button
            key={o.valor}
            type="button"
            role="radio"
            aria-checked={ativo}
            onClick={() => props.onChange(o.valor)}
            className={`min-h-12 rounded-xl font-semibold transition ${ativo ? 'bg-carbon-950 text-white shadow' : 'text-carbon-700 hover:bg-white'}`}
          >
            {o.rotulo}
          </button>
        );
      })}
    </div>
  );
}

function Chave({ rotulo, ligado, onChange }: { rotulo: string; ligado: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex min-h-12 cursor-pointer items-center justify-between gap-3 rounded-xl px-1">
      <span className="font-semibold text-carbon-900">{rotulo}</span>
      <input type="checkbox" role="switch" checked={ligado} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
      <span aria-hidden="true" className="relative h-8 w-14 rounded-full bg-carbon-300 transition peer-checked:bg-green-600 peer-focus-visible:outline peer-focus-visible:outline-3 peer-focus-visible:outline-gold-400 after:absolute after:left-1 after:top-1 after:size-6 after:rounded-full after:bg-white after:transition peer-checked:after:translate-x-6" />
    </label>
  );
}
