import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { buildWhatsAppUrl, mensagens } from '../../lib/whatsapp';
import { formatMilhar } from '../../lib/format';
import { IconeWhatsApp } from '../veiculos/VehicleCard';

interface Props {
  /** Carros do estoque para o campo "carro de interesse" (troca) */
  carrosEstoque: string[];
  /** Ano atual (calculado no build) */
  anoAtual: number;
}

type Interesse = 'vender' | 'trocar';

const CONSERVACAO = [
  'Ótimo — sem detalhes',
  'Bom — pequenos detalhes',
  'Regular — precisa de alguns reparos',
  'Precisa de reparos maiores',
];

const campoClasse =
  'min-h-12 w-full rounded-xl border border-carbon-300 bg-white px-3.5 text-base text-carbon-900 placeholder:text-carbon-300 focus:border-gold-400 aria-[invalid=true]:border-red-600';

function Campo(props: { id: string; label: string; opcional?: boolean; children: ReactNode; className?: string }) {
  return (
    <div className={`flex flex-col gap-1.5 ${props.className ?? ''}`}>
      <label htmlFor={props.id} className="text-sm font-semibold text-carbon-900">
        {props.label}
        {props.opcional && <span className="font-normal text-carbon-600"> (opcional)</span>}
      </label>
      {props.children}
    </div>
  );
}

export default function EvaluationForm({ carrosEstoque, anoAtual }: Props) {
  const uid = useId();
  const id = (nome: string) => `${uid}-${nome}`;

  const [interesse, setInteresse] = useState<Interesse>('vender');
  const [km, setKm] = useState('');
  const [linkEnviado, setLinkEnviado] = useState<string | null>(null);
  const confirmacaoRef = useRef<HTMLDivElement>(null);

  // Botões "Quero vender" / "Quero trocar" do topo levam para #avaliar-vender / #avaliar-trocar
  useEffect(() => {
    const aplicarHash = () => {
      if (window.location.hash === '#avaliar-trocar') setInteresse('trocar');
      if (window.location.hash === '#avaliar-vender') setInteresse('vender');
    };
    aplicarHash();
    window.addEventListener('hashchange', aplicarHash);
    return () => window.removeEventListener('hashchange', aplicarHash);
  }, []);

  const anos: number[] = [];
  for (let a = anoAtual + 1; a >= 1980; a--) anos.push(a);

  function enviar(e: { preventDefault(): void; currentTarget: HTMLFormElement }) {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    const dados = new FormData(form);
    const texto = (k: string) => String(dados.get(k) ?? '').trim();

    const url = buildWhatsAppUrl(
      mensagens.avaliacao({
        nome: texto('nome'),
        interesse,
        marca: texto('marca'),
        modelo: texto('modelo'),
        ano: texto('ano'),
        km: texto('km'),
        conservacao: texto('conservacao'),
        carroDesejado: texto('carroDesejado'),
        observacoes: texto('observacoes'),
      }),
    );

    window.open(url, '_blank', 'noopener');
    setLinkEnviado(url);
    requestAnimationFrame(() => confirmacaoRef.current?.focus());
  }

  return (
    <form onSubmit={enviar} className="rounded-3xl bg-white p-5 shadow-xl ring-1 ring-black/5 sm:p-8">
      <fieldset>
        <legend className="mb-3 text-sm font-semibold text-carbon-900">O que você quer fazer?</legend>
        <div className="grid grid-cols-2 gap-2 rounded-2xl bg-paper p-1.5">
          {(['vender', 'trocar'] as const).map((op) => (
            <label
              key={op}
              className={`flex min-h-12 cursor-pointer items-center justify-center rounded-xl text-base font-semibold transition has-[:focus-visible]:outline has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-gold-400 ${
                interesse === op ? 'bg-carbon-950 text-white shadow' : 'text-carbon-700 hover:bg-white'
              }`}
            >
              <input
                type="radio"
                name="interesse"
                value={op}
                checked={interesse === op}
                onChange={() => setInteresse(op)}
                className="sr-only"
              />
              {op === 'vender' ? 'Vender meu veículo' : 'Trocar meu veículo'}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <Campo id={id('nome')} label="Seu nome" className="sm:col-span-2">
          <input id={id('nome')} name="nome" type="text" autoComplete="name" required className={campoClasse} placeholder="Como podemos te chamar?" />
        </Campo>

        <Campo id={id('marca')} label="Marca do seu veículo">
          <input id={id('marca')} name="marca" type="text" required className={campoClasse} placeholder="Ex.: Chevrolet" />
        </Campo>

        <Campo id={id('modelo')} label="Modelo e versão">
          <input id={id('modelo')} name="modelo" type="text" required className={campoClasse} placeholder="Ex.: Onix 1.0 LT" />
        </Campo>

        <Campo id={id('ano')} label="Ano (modelo)">
          <select id={id('ano')} name="ano" required defaultValue="" className={campoClasse}>
            <option value="" disabled>
              Selecione
            </option>
            {anos.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </Campo>

        <Campo id={id('km')} label="Quilometragem">
          <input
            id={id('km')}
            name="km"
            type="text"
            inputMode="numeric"
            required
            pattern="[0-9.]{1,9}"
            value={km}
            onChange={(e) => setKm(formatMilhar(e.target.value))}
            className={campoClasse}
            placeholder="Ex.: 45.000"
          />
        </Campo>

        <Campo id={id('conservacao')} label="Estado de conservação" className="sm:col-span-2">
          <select id={id('conservacao')} name="conservacao" required defaultValue="" className={campoClasse}>
            <option value="" disabled>
              Selecione
            </option>
            {CONSERVACAO.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </Campo>

        {interesse === 'trocar' && (
          <Campo id={id('carroDesejado')} label="Veículo do estoque que te interessa" opcional className="sm:col-span-2">
            <select id={id('carroDesejado')} name="carroDesejado" defaultValue="" className={campoClasse}>
              <option value="">Ainda não escolhi</option>
              {carrosEstoque.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </Campo>
        )}

        <Campo id={id('observacoes')} label="Algo mais que devemos saber?" opcional className="sm:col-span-2">
          <textarea
            id={id('observacoes')}
            name="observacoes"
            rows={3}
            className={`${campoClasse} py-3`}
            placeholder="Ex.: único dono, revisões em dia, pneus novos, financiamento em aberto..."
          />
        </Campo>
      </div>

      <button
        type="submit"
        className="mt-6 inline-flex min-h-14 w-full items-center justify-center gap-2.5 rounded-full bg-whatsapp px-6 text-lg font-semibold text-whatsapp-ink shadow-lg transition hover:bg-whatsapp-hover active:scale-[0.99]"
      >
        <IconeWhatsApp className="size-6" />
        Enviar para avaliação no WhatsApp
      </button>
      <p className="mt-3 text-center text-xs text-carbon-600">
        Seus dados vão direto para a nossa conversa no WhatsApp. Não guardamos nada no site.
      </p>

      {linkEnviado && (
        <div
          ref={confirmacaoRef}
          tabIndex={-1}
          role="status"
          className="mt-5 rounded-2xl bg-paper p-4 text-center text-sm text-carbon-900 outline-none"
        >
          Abrimos o WhatsApp com a sua mensagem pronta. É só tocar em <strong>enviar</strong> lá.{' '}
          <a href={linkEnviado} target="_blank" rel="noopener" className="font-semibold text-gold-600 underline">
            Não abriu? Toque aqui.
          </a>
        </div>
      )}
    </form>
  );
}
