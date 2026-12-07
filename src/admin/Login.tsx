import { useState } from 'react';
import { supabase } from '../lib/supabase/navegador';
import { Aviso, Botao, Campo, classeCampo } from './ui';

export default function Login() {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState<string | null>(null);
  const [entrando, setEntrando] = useState(false);
  const [modo, setModo] = useState<'entrar' | 'esqueci' | 'enviado'>('entrar');

  async function entrar(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);
    setEntrando(true);
    const { error } = await supabase().auth.signInWithPassword({ email: email.trim(), password: senha });
    setEntrando(false);
    if (error) {
      setErro(
        /invalid login credentials/i.test(error.message)
          ? 'E-mail ou senha incorretos.'
          : /fetch|network/i.test(error.message)
            ? 'Sem conexão com a internet.'
            : `Não foi possível entrar: ${error.message}`,
      );
    }
  }

  async function recuperar(e: React.FormEvent) {
    e.preventDefault();
    setEntrando(true);
    await supabase().auth.resetPasswordForEmail(email.trim(), { redirectTo: `${location.origin}/admin/` });
    setEntrando(false);
    setModo('enviado');
  }

  if (modo === 'enviado') {
    return (
      <div className="mx-auto max-w-sm pt-6">
        <Aviso tipo="ok">Se esse e-mail tiver acesso, enviamos um link para criar uma nova senha. Confira a caixa de entrada.</Aviso>
        <Botao variante="fantasma" className="mt-3 w-full" onClick={() => setModo('entrar')}>Voltar</Botao>
      </div>
    );
  }

  return (
    <form onSubmit={modo === 'entrar' ? entrar : recuperar} className="mx-auto max-w-sm space-y-4 rounded-3xl bg-white p-6 pt-7 shadow-sm">
      <h1 className="font-display text-3xl font-extrabold uppercase italic text-carbon-950">
        {modo === 'entrar' ? 'Entrar no painel' : 'Esqueci a senha'}
      </h1>
      {erro && <Aviso tipo="erro">{erro}</Aviso>}
      <Campo label="E-mail">
        {(id) => (
          <input id={id} type="email" autoComplete="username" inputMode="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={classeCampo} />
        )}
      </Campo>
      {modo === 'entrar' && (
        <Campo label="Senha">
          {(id) => (
            <input id={id} type="password" autoComplete="current-password" required value={senha} onChange={(e) => setSenha(e.target.value)} className={classeCampo} />
          )}
        </Campo>
      )}
      <Botao type="submit" className="w-full" carregando={entrando}>
        {modo === 'entrar' ? 'Entrar' : 'Enviar link por e-mail'}
      </Botao>
      <button type="button" onClick={() => { setModo(modo === 'entrar' ? 'esqueci' : 'entrar'); setErro(null); }} className="min-h-11 w-full text-sm font-semibold text-gold-600">
        {modo === 'entrar' ? 'Esqueci minha senha' : 'Voltar para o login'}
      </button>
    </form>
  );
}

/** Tela para criar a nova senha depois de tocar no link do e-mail. */
export function NovaSenha({ onPronto }: { onPronto: () => void }) {
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);

  async function salvar(e: React.FormEvent) {
    e.preventDefault();
    if (senha.length < 8) {
      setErro('A senha precisa ter pelo menos 8 caracteres.');
      return;
    }
    setSalvando(true);
    const { error } = await supabase().auth.updateUser({ password: senha });
    setSalvando(false);
    if (error) setErro(`Não foi possível salvar: ${error.message}`);
    else onPronto();
  }

  return (
    <form onSubmit={salvar} className="mx-auto max-w-sm space-y-4 rounded-3xl bg-white p-6 shadow-sm">
      <h1 className="font-display text-3xl font-extrabold uppercase italic text-carbon-950">Criar nova senha</h1>
      {erro && <Aviso tipo="erro">{erro}</Aviso>}
      <Campo label="Nova senha" dica="Pelo menos 8 caracteres.">
        {(id, a) => (
          <input id={id} {...a} type="password" autoComplete="new-password" required minLength={8} value={senha} onChange={(e) => setSenha(e.target.value)} className={classeCampo} />
        )}
      </Campo>
      <Botao type="submit" className="w-full" carregando={salvando}>Salvar senha</Botao>
    </form>
  );
}
