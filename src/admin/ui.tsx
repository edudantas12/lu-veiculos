/** Peças visuais do painel: botões grandes, campos, avisos e confirmação. */
import { useEffect, useId, useRef, type ReactNode, type ButtonHTMLAttributes } from 'react';

export const classeCampo =
  'min-h-12 w-full rounded-xl border border-carbon-300 bg-white px-3.5 text-base text-carbon-900 placeholder:text-carbon-300 focus:border-gold-400 aria-[invalid=true]:border-red-600';

type Variante = 'primario' | 'secundario' | 'perigo' | 'fantasma';
const VARIANTES: Record<Variante, string> = {
  primario: 'bg-carbon-950 text-white hover:bg-carbon-800',
  secundario: 'border-2 border-carbon-950 text-carbon-950 hover:bg-carbon-950 hover:text-white',
  perigo: 'bg-red-700 text-white hover:bg-red-800',
  fantasma: 'text-carbon-700 hover:bg-black/5',
};

export function Botao({
  variante = 'primario',
  className = '',
  carregando,
  children,
  ...resto
}: ButtonHTMLAttributes<HTMLButtonElement> & { variante?: Variante; carregando?: boolean }) {
  return (
    <button
      type="button"
      {...resto}
      disabled={resto.disabled || carregando}
      className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-5 font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${VARIANTES[variante]} ${className}`}
    >
      {carregando && <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />}
      {children}
    </button>
  );
}

export function Campo(props: {
  label: string;
  erro?: string;
  dica?: string;
  opcional?: boolean;
  className?: string;
  children: (id: string, attrs: { 'aria-invalid'?: boolean; 'aria-describedby'?: string }) => ReactNode;
}) {
  const id = useId();
  const idInfo = `${id}-info`;
  return (
    <div className={`flex flex-col gap-1.5 ${props.className ?? ''}`}>
      <label htmlFor={id} className="text-sm font-semibold text-carbon-900">
        {props.label}
        {props.opcional && <span className="font-normal text-carbon-600"> (opcional)</span>}
      </label>
      {props.children(id, {
        'aria-invalid': props.erro ? true : undefined,
        'aria-describedby': props.erro || props.dica ? idInfo : undefined,
      })}
      {(props.erro || props.dica) && (
        <p id={idInfo} className={`text-sm ${props.erro ? 'font-semibold text-red-700' : 'text-carbon-600'}`}>
          {props.erro ?? props.dica}
        </p>
      )}
    </div>
  );
}

export function Aviso({ tipo = 'info', children }: { tipo?: 'info' | 'erro' | 'ok'; children: ReactNode }) {
  const cores = {
    info: 'bg-paper text-carbon-900',
    erro: 'bg-red-50 text-red-800 ring-1 ring-red-200',
    ok: 'bg-green-50 text-green-900 ring-1 ring-green-200',
  };
  return (
    <div role={tipo === 'erro' ? 'alert' : 'status'} className={`rounded-2xl p-4 text-base ${cores[tipo]}`}>
      {children}
    </div>
  );
}

export function Carregando({ texto = 'Carregando…' }: { texto?: string }) {
  return (
    <p className="flex items-center justify-center gap-3 py-12 text-carbon-600" role="status">
      <span className="size-5 animate-spin rounded-full border-2 border-carbon-600 border-t-transparent" aria-hidden="true" />
      {texto}
    </p>
  );
}

/** Janela de confirmação (ex.: "Excluir veículo?"). Usa <dialog> nativo: acessível e funciona no celular. */
export function Confirmar(props: {
  aberto: boolean;
  titulo: string;
  texto: ReactNode;
  botaoConfirmar: string;
  perigo?: boolean;
  carregando?: boolean;
  onConfirmar: () => void;
  onCancelar: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (props.aberto && !d.open) d.showModal();
    if (!props.aberto && d.open) d.close();
  }, [props.aberto]);
  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        props.onCancelar();
      }}
      className="m-auto w-[min(92vw,420px)] rounded-3xl p-6 backdrop:bg-black/60"
    >
      <h2 className="font-display text-2xl font-bold uppercase italic text-carbon-950">{props.titulo}</h2>
      <div className="mt-2 text-carbon-700">{props.texto}</div>
      <div className="mt-6 grid gap-2">
        <Botao variante={props.perigo ? 'perigo' : 'primario'} carregando={props.carregando} onClick={props.onConfirmar}>
          {props.botaoConfirmar}
        </Botao>
        <Botao variante="fantasma" onClick={props.onCancelar} disabled={props.carregando}>
          Cancelar
        </Botao>
      </div>
    </dialog>
  );
}

export function Titulo({ children, acao }: { children: ReactNode; acao?: ReactNode }) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <h1 className="font-display text-3xl font-extrabold uppercase italic text-carbon-950">{children}</h1>
      {acao}
    </div>
  );
}

export function Selo({ children, cor = 'cinza' }: { children: ReactNode; cor?: 'verde' | 'amarelo' | 'cinza' | 'azul' | 'vermelho' }) {
  const cores = {
    verde: 'bg-green-100 text-green-900',
    amarelo: 'bg-amber-100 text-amber-900',
    cinza: 'bg-black/10 text-carbon-800',
    azul: 'bg-sky-100 text-sky-900',
    vermelho: 'bg-red-100 text-red-900',
  };
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold ${cores[cor]}`}>{children}</span>;
}

/** "2026-12-07T13:00:00Z" → "hoje, 10:00" | "ontem, 18:20" | "03/12, 09:15" */
export function dataCurta(iso: string): string {
  const d = new Date(iso);
  const hoje = new Date();
  const ontem = new Date();
  ontem.setDate(hoje.getDate() - 1);
  const hora = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  if (d.toDateString() === hoje.toDateString()) return `hoje, ${hora}`;
  if (d.toDateString() === ontem.toDateString()) return `ontem, ${hora}`;
  return `${d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: d.getFullYear() === hoje.getFullYear() ? undefined : '2-digit' })}, ${hora}`;
}

export function mensagemErro(e: unknown): string {
  const msg = e instanceof Error ? e.message : typeof e === 'object' && e && 'message' in e ? String((e as { message: unknown }).message) : String(e);
  if (/Failed to fetch|NetworkError|Load failed/i.test(msg)) return 'Sem conexão com a internet. Verifique e tente de novo.';
  if (/JWT|session|not authenticated/i.test(msg)) return 'Sua sessão expirou. Saia e entre de novo.';
  if (/row-level security|permission denied/i.test(msg)) return 'Seu usuário não tem permissão para isso.';
  if (/duplicate key.*slug/i.test(msg)) return 'Já existe um veículo com esse mesmo nome e ano.';
  return `Algo deu errado: ${msg}`;
}
