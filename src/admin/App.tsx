/**
 * Painel administrativo da Lu Veículos (/admin).
 * App React que roda só no navegador; fala direto com o Supabase usando a chave pública.
 * Quem pode o quê é decidido pelas regras de segurança do banco (RLS), não por este código.
 */
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase, supabaseConfigurado } from '../lib/supabase/navegador';
import { Aviso, Botao, Carregando } from './ui';
import Login, { NovaSenha } from './Login';
import Resumo from './Resumo';
import ListaVeiculos from './veiculos/ListaVeiculos';
import FormVeiculo from './veiculos/FormVeiculo';
import ListaLeads from './leads/ListaLeads';
import DetalheLead from './leads/DetalheLead';

/** Rotas pelo "#" da URL: #/ · #/estoque · #/estoque/novo · #/estoque/<id> · #/leads · #/leads/<id> */
function lerRota(): string[] {
  return window.location.hash.replace(/^#\/?/, '').split('?')[0].split('/').filter(Boolean);
}
/** Parâmetros depois do "?" no "#", ex.: #/leads?status=novo */
export function paramsRota(): URLSearchParams {
  return new URLSearchParams(window.location.hash.split('?')[1] ?? '');
}
export function irPara(caminho: string) {
  window.location.hash = `#/${caminho}`;
}

export interface Aviso_ {
  tipo: 'ok' | 'erro' | 'info';
  texto: string;
}

export default function App() {
  const [sessao, setSessao] = useState<Session | null | undefined>(undefined);
  const [ehEquipe, setEhEquipe] = useState<boolean | undefined>(undefined);
  const [rota, setRota] = useState<string[]>(lerRota);
  const [aviso, setAviso] = useState<Aviso_ | null>(null);
  const [criandoSenha, setCriandoSenha] = useState(false);

  useEffect(() => {
    if (!supabaseConfigurado) return;
    const sb = supabase();
    sb.auth.getSession().then(({ data }) => setSessao(data.session));
    const { data } = sb.auth.onAuthStateChange((evento, s) => {
      setSessao(s);
      // Chegou pelo link "esqueci minha senha" do e-mail
      if (evento === 'PASSWORD_RECOVERY') setCriandoSenha(true);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!sessao) {
      setEhEquipe(undefined);
      return;
    }
    supabase()
      .rpc('eh_equipe')
      .then(({ data, error }) => setEhEquipe(!error && data === true));
  }, [sessao?.user.id]);

  useEffect(() => {
    const aoMudar = () => {
      setRota(lerRota());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', aoMudar);
    return () => window.removeEventListener('hashchange', aoMudar);
  }, []);

  useEffect(() => {
    if (!aviso) return;
    const t = setTimeout(() => setAviso(null), aviso.tipo === 'erro' ? 9000 : 5000);
    return () => clearTimeout(t);
  }, [aviso]);

  const avisar = useCallback((a: Aviso_) => setAviso(a), []);

  if (!supabaseConfigurado) {
    return (
      <Moldura>
        <Aviso tipo="erro">O painel ainda não está ligado ao banco de dados (variáveis do Supabase não configuradas).</Aviso>
      </Moldura>
    );
  }
  if (sessao === undefined) return <Moldura><Carregando /></Moldura>;
  if (!sessao) return <Moldura><Login /></Moldura>;
  if (criandoSenha) return <Moldura><NovaSenha onPronto={() => { setCriandoSenha(false); irPara(''); }} /></Moldura>;
  if (ehEquipe === undefined) return <Moldura><Carregando texto="Conferindo seu acesso…" /></Moldura>;
  if (!ehEquipe) {
    return (
      <Moldura>
        <Aviso tipo="erro">
          O usuário <strong>{sessao.user.email}</strong> não tem acesso ao painel. Peça para o responsável liberar.
        </Aviso>
        <Botao className="mt-4 w-full" variante="secundario" onClick={() => supabase().auth.signOut()}>
          Sair
        </Botao>
      </Moldura>
    );
  }

  const [secao = '', id] = rota;
  let tela: ReactNode;
  if (secao === 'estoque' && id) tela = <FormVeiculo key={id} id={id === 'novo' ? null : id} avisar={avisar} />;
  else if (secao === 'estoque') tela = <ListaVeiculos />;
  else if (secao === 'leads' && id) tela = <DetalheLead key={id} id={id} avisar={avisar} />;
  else if (secao === 'leads') tela = <ListaLeads />;
  else tela = <Resumo />;

  return (
    <Moldura email={sessao.user.email} secao={secao || 'resumo'}>
      {aviso && (
        <div className="fixed inset-x-3 top-3 z-50 mx-auto max-w-xl shadow-xl" onClick={() => setAviso(null)}>
          <Aviso tipo={aviso.tipo}>{aviso.texto}</Aviso>
        </div>
      )}
      {tela}
    </Moldura>
  );
}

const ABAS = [
  { secao: 'resumo', href: '#/', rotulo: 'Resumo', icone: 'M3 13h8V3H3zm10 8h8V11h-8zM3 21h8v-6H3zm10-18v6h8V3z' },
  { secao: 'estoque', href: '#/estoque', rotulo: 'Estoque', icone: 'M5 11l1.5-4.5h11L19 11M5 11h14v6H5zM7 17v2M17 17v2M7.5 14h.01M16.5 14h.01' },
  { secao: 'leads', href: '#/leads', rotulo: 'Contatos', icone: 'M4 5h16v11H8l-4 4zM8 9h8M8 12h5' },
];

function Moldura({ children, email, secao }: { children: ReactNode; email?: string; secao?: string }) {
  return (
    <div className="min-h-dvh bg-[#efefec] pb-28">
      <header className="sticky top-0 z-30 bg-carbon-950 text-white">
        <div className="mx-auto flex h-14 max-w-3xl items-center justify-between gap-3 px-4">
          <p className="font-display text-xl font-extrabold uppercase italic">
            Lu Veículos <span className="text-gold-400">· Painel</span>
          </p>
          {email && (
            <button
              type="button"
              onClick={() => supabase().auth.signOut()}
              className="min-h-11 rounded-full px-3 text-sm font-semibold text-carbon-300 hover:text-white"
            >
              Sair
            </button>
          )}
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-4 py-5">{children}</main>
      {secao && (
        <nav aria-label="Seções do painel" className="fixed inset-x-0 bottom-0 z-30 border-t border-black/10 bg-white pb-[env(safe-area-inset-bottom)]">
          <ul className="mx-auto grid max-w-3xl grid-cols-3">
            {ABAS.map((a) => {
              const ativa = a.secao === secao;
              return (
                <li key={a.secao}>
                  <a
                    href={a.href}
                    aria-current={ativa ? 'page' : undefined}
                    className={`flex min-h-16 flex-col items-center justify-center gap-1 text-sm font-semibold ${ativa ? 'text-carbon-950' : 'text-carbon-600'}`}
                  >
                    <svg viewBox="0 0 24 24" className={`size-6 ${ativa ? 'text-gold-600' : ''}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d={a.icone} />
                    </svg>
                    {a.rotulo}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </div>
  );
}
