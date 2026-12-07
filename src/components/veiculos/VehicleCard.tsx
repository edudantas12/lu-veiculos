import type { VeiculoCard } from '../../types/veiculo';
import { WHATSAPP_PATH } from '../../lib/icones';

interface Props {
  carro: VeiculoCard;
  sizes: string;
  /** Primeiras fotos visíveis podem carregar sem lazy */
  prioridade?: boolean;
  /** Nível do título dentro da página */
  headingLevel?: 'h3' | 'h4';
}

export function IconeWhatsApp({ className = 'size-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <path fill="currentColor" d={WHATSAPP_PATH} />
    </svg>
  );
}

export default function VehicleCard({ carro, sizes, prioridade = false, headingLevel = 'h3' }: Props) {
  const Titulo = headingLevel;
  // Sem km cadastrada, o espaço mostra o tipo do veículo
  const specs = [
    { rotulo: 'Ano', valor: carro.anos },
    carro.km != null
      ? { rotulo: 'Quilometragem', valor: carro.kmTexto }
      : { rotulo: 'Tipo', valor: carro.categoria ?? '—' },
    { rotulo: 'Câmbio', valor: carro.cambio ?? 'Consulte' },
    { rotulo: 'Combustível', valor: carro.combustivel ?? 'Consulte' },
  ];

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/5 transition hover:-translate-y-0.5 hover:shadow-xl has-[h3_a:focus-visible]:outline has-[h3_a:focus-visible]:outline-3 has-[h3_a:focus-visible]:outline-gold-400 has-[h4_a:focus-visible]:outline has-[h4_a:focus-visible]:outline-3 has-[h4_a:focus-visible]:outline-gold-400">
      <div className="relative aspect-square overflow-hidden bg-carbon-950">
        <picture>
          <source type="image/avif" srcSet={carro.foto.srcsetAvif} sizes={sizes} />
          <source type="image/webp" srcSet={carro.foto.srcsetWebp} sizes={sizes} />
          <img
            src={carro.foto.src}
            alt={carro.foto.alt}
            width={carro.foto.width}
            height={carro.foto.height}
            loading={prioridade ? 'eager' : 'lazy'}
            decoding="async"
            className="size-full object-cover transition duration-500 group-hover:scale-[1.03]"
          />
        </picture>
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {carro.reservado && (
            <span className="rounded-full bg-carbon-950/85 px-2.5 py-1 text-xs font-semibold text-gold-300">
              Reservado
            </span>
          )}
          {carro.precoAntigoTexto && (
            <span className="rounded-full bg-gold-400 px-2.5 py-1 text-xs font-bold text-carbon-950">
              Oferta
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <Titulo className="font-display text-2xl font-bold uppercase italic leading-tight text-carbon-950">
          {/* O link do título cobre o card inteiro (toque em qualquer lugar abre a página do veículo) */}
          <a href={carro.url} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none">
            {carro.nome}
            {carro.versao && (
              <span className="block font-sans text-sm font-medium normal-case not-italic text-carbon-600">
                {carro.versao}
              </span>
            )}
          </a>
        </Titulo>

        <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1.5 text-sm">
          {specs.map((s) => (
            <div key={s.rotulo} className="flex flex-col">
              <dt className="text-xs text-carbon-600">{s.rotulo}</dt>
              <dd className="font-semibold text-carbon-900">{s.valor}</dd>
            </div>
          ))}
        </dl>

        {(carro.observacao || carro.aceitaTroca) && (
          <ul className="mt-3 flex flex-wrap gap-1.5 text-xs font-medium">
            {carro.aceitaTroca && (
              <li className="rounded-full bg-paper px-2.5 py-1 text-carbon-700">
                <span aria-hidden="true" className="text-gold-600">★ </span>Aceita troca
              </li>
            )}
            {carro.observacao && (
              <li className="rounded-full bg-paper px-2.5 py-1 text-carbon-700">
                <span aria-hidden="true" className="text-gold-600">★ </span>
                {carro.observacao}
              </li>
            )}
          </ul>
        )}

        <div className="mt-auto pt-4">
          <p className="leading-tight">
            {carro.precoAntigoTexto && (
              <span className="mr-2 text-sm text-carbon-600 line-through">
                <span className="sr-only">De </span>
                {carro.precoAntigoTexto}
              </span>
            )}
            <span className="font-display text-3xl font-extrabold italic text-carbon-950">
              {carro.precoAntigoTexto && <span className="sr-only">por </span>}
              {carro.precoTexto}
            </span>
          </p>
          <span className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-gold-600" aria-hidden="true">
            Ver fotos e detalhes →
          </span>
          <a
            href={carro.whatsappUrl}
            target="_blank"
            rel="noopener"
            data-lead="veiculo-card"
            data-lead-veiculo={`${carro.titulo} ${carro.anos}`}
            data-lead-veiculo-id={carro.dbId}
            data-lead-ref={carro.id}
            className="relative z-10 mt-3 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-whatsapp px-5 font-semibold text-whatsapp-ink transition hover:bg-whatsapp-hover active:scale-[0.98]"
          >
            <IconeWhatsApp />
            Tenho interesse
            <span className="sr-only">
              {' '}
              no {carro.titulo} {carro.anos}
            </span>
          </a>
        </div>
      </div>
    </article>
  );
}
