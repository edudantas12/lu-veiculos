/**
 * Regras do lead — as mesmas que o banco aplica (CHECKs em supabase/migrations).
 * Validação escrita à mão (sem biblioteca) para não pesar no site público: é carregada em toda página.
 */
export const TIPOS_LEAD = ['interesse_veiculo', 'avaliacao_venda', 'avaliacao_troca'] as const;

export interface LeadNovo {
  tipo: (typeof TIPOS_LEAD)[number];
  veiculo_id?: string | null;
  veiculo_descricao?: string;
  nome?: string;
  /** Só números, com DDD (10 ou 11 dígitos, pode vir com 55 na frente) */
  telefone?: string;
  dados: Record<string, string>;
  origem?: string;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Devolve o lead limpo, ou null se não respeitar as regras do banco. */
export function validarLead(l: LeadNovo): LeadNovo | null {
  if (!TIPOS_LEAD.includes(l.tipo)) return null;
  if (l.veiculo_id != null && !UUID.test(l.veiculo_id)) return null;
  if (l.telefone != null && !/^[0-9]{10,13}$/.test(l.telefone)) return null;
  const dados: Record<string, string> = {};
  for (const [k, v] of Object.entries(l.dados ?? {})) {
    if (typeof v !== 'string') return null;
    if (v) dados[k.slice(0, 40)] = v.slice(0, 1000);
  }
  return {
    tipo: l.tipo,
    veiculo_id: l.veiculo_id ?? null,
    veiculo_descricao: l.veiculo_descricao?.slice(0, 200) || undefined,
    nome: l.nome?.trim().slice(0, 100) || undefined,
    telefone: l.telefone,
    dados,
    origem: l.origem?.slice(0, 200),
  };
}

/** "(16) 99405-6975" → "16994056975"; vazio → undefined */
export function limparTelefone(texto: string): string | undefined {
  const d = texto.replace(/\D/g, '');
  return d ? d : undefined;
}

export function telefoneValido(texto: string): boolean {
  const d = texto.replace(/\D/g, '');
  return d === '' || /^[0-9]{10,13}$/.test(d);
}

/** Máscara enquanto digita: "16994056975" → "(16) 99405-6975" */
export function mascaraTelefone(texto: string): string {
  const d = texto.replace(/\D/g, '').slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : '';
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}
