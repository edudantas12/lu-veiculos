import type { Enum } from '../../lib/supabase/tipos-db';

export const ROTULO_TIPO_LEAD: Record<Enum<'tipo_lead'>, string> = {
  interesse_veiculo: 'Interesse em veículo',
  avaliacao_venda: 'Quer vender',
  avaliacao_troca: 'Quer trocar',
};
export const ROTULO_STATUS_LEAD: Record<Enum<'status_lead'>, string> = {
  novo: 'Novo',
  negociacao: 'Em negociação',
  vendido: 'Vendido',
  perdido: 'Perdido',
};
export const COR_STATUS_LEAD = { novo: 'amarelo', negociacao: 'azul', vendido: 'verde', perdido: 'cinza' } as const;
export const ROTULO_CAMPO: Record<string, string> = {
  marca: 'Marca',
  modelo: 'Modelo',
  ano: 'Ano',
  km: 'Quilometragem',
  conservacao: 'Conservação',
  observacoes: 'Observações',
  referencia: 'Referência do veículo',
  botao: 'Botão',
};

/** "16994056975" → "(16) 99405-6975" */
export function formatarTelefone(t: string | null): string {
  if (!t) return '';
  const d = t.replace(/^55(?=\d{10,11}$)/, '');
  if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return t;
}
export function linkWhatsApp(t: string): string {
  const d = t.replace(/\D/g, '');
  return `https://wa.me/${d.length <= 11 ? `55${d}` : d}`;
}
