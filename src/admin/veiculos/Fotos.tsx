/** Gerenciar fotos: adicionar (câmera ou galeria), mudar ordem, escolher capa e remover. */
import { useRef, useState } from 'react';
import { MAX_FOTOS, prepararFoto, type FotoEdicao } from './preparar-foto';
import { Aviso } from '../ui';

interface Props {
  fotos: FotoEdicao[];
  onChange: (fotos: FotoEdicao[]) => void;
}

export default function Fotos({ fotos, onChange }: Props) {
  const entrada = useRef<HTMLInputElement>(null);
  const [preparando, setPreparando] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  async function adicionar(lista: FileList | null) {
    if (!lista?.length) return;
    setErro(null);
    const arquivos = [...lista].slice(0, MAX_FOTOS - fotos.length);
    if (lista.length > arquivos.length) setErro(`Cada veículo pode ter até ${MAX_FOTOS} fotos.`);
    let atual = fotos;
    for (let i = 0; i < arquivos.length; i++) {
      setPreparando(`Preparando foto ${i + 1} de ${arquivos.length}…`);
      try {
        const f = await prepararFoto(arquivos[i]);
        atual = [...atual, f];
        onChange(atual);
      } catch (e) {
        setErro(e instanceof Error ? e.message : 'Não foi possível usar uma das fotos.');
      }
    }
    setPreparando(null);
    if (entrada.current) entrada.current.value = '';
  }

  function mover(i: number, para: number) {
    if (para < 0 || para >= fotos.length) return;
    const nova = [...fotos];
    const [f] = nova.splice(i, 1);
    nova.splice(para, 0, f);
    onChange(nova);
  }

  function remover(i: number) {
    const f = fotos[i];
    if (f.arquivo) URL.revokeObjectURL(f.url);
    onChange(fotos.filter((_, j) => j !== i));
  }

  return (
    <div className="space-y-3">
      {erro && <Aviso tipo="erro">{erro}</Aviso>}
      {fotos.length === 0 && <p className="text-carbon-600">Nenhuma foto ainda. A primeira foto será a capa no site.</p>}

      <ol className="grid gap-3 sm:grid-cols-2">
        {fotos.map((f, i) => (
          <li key={f.chave} className="overflow-hidden rounded-2xl bg-white ring-1 ring-black/10">
            <div className="relative">
              <img src={f.url} alt={`Foto ${i + 1}`} className="aspect-[4/3] w-full object-cover" />
              <span className={`absolute left-2 top-2 rounded-full px-2.5 py-1 text-xs font-bold ${i === 0 ? 'bg-gold-400 text-carbon-950' : 'bg-carbon-950/80 text-white'}`}>
                {i === 0 ? '★ Capa' : `Foto ${i + 1}`}
              </span>
              {f.arquivo && (
                <span className="absolute right-2 top-2 rounded-full bg-sky-600 px-2.5 py-1 text-xs font-bold text-white">Nova</span>
              )}
            </div>
            <div className="grid grid-cols-4 gap-1 p-1.5">
              <BotaoFoto rotulo="Mover para cima" onClick={() => mover(i, i - 1)} desativado={i === 0}>▲</BotaoFoto>
              <BotaoFoto rotulo="Mover para baixo" onClick={() => mover(i, i + 1)} desativado={i === fotos.length - 1}>▼</BotaoFoto>
              <BotaoFoto rotulo="Tornar capa" onClick={() => mover(i, 0)} desativado={i === 0}>★</BotaoFoto>
              <BotaoFoto rotulo="Remover foto" onClick={() => remover(i)} perigo>✕</BotaoFoto>
            </div>
          </li>
        ))}
      </ol>

      {preparando && <p role="status" className="text-sm font-semibold text-carbon-700">{preparando}</p>}

      {fotos.length < MAX_FOTOS && (
        <label className="flex min-h-14 cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-carbon-300 bg-white font-semibold text-carbon-900 has-[:focus-visible]:outline has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-gold-400">
          <span aria-hidden="true" className="text-xl">＋</span> Adicionar fotos
          <input
            ref={entrada}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/*"
            multiple
            className="sr-only"
            disabled={Boolean(preparando)}
            onChange={(e) => adicionar(e.target.files)}
          />
        </label>
      )}
      <p className="text-sm text-carbon-600">Use ▲ ▼ para mudar a ordem e ★ para escolher a capa. As mudanças valem quando você tocar em Salvar.</p>
    </div>
  );
}

function BotaoFoto(props: { rotulo: string; onClick: () => void; desativado?: boolean; perigo?: boolean; children: string }) {
  return (
    <button
      type="button"
      onClick={props.onClick}
      disabled={props.desativado}
      aria-label={props.rotulo}
      title={props.rotulo}
      className={`min-h-12 rounded-xl text-lg font-bold disabled:opacity-25 ${props.perigo ? 'text-red-700 hover:bg-red-50' : 'text-carbon-900 hover:bg-black/5'}`}
    >
      {props.children}
    </button>
  );
}
