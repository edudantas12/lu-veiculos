/**
 * DEPOIMENTOS REAIS DE CLIENTES
 * ----------------------------------------------------------------------------
 * Enquanto a lista estiver vazia, a seção "Depoimentos" NÃO aparece no site.
 * Só cadastre depoimentos reais, com autorização do cliente.
 *
 * Exemplo:
 *   {
 *     nome: 'Maria S.',
 *     cidade: 'Orlândia-SP',
 *     texto: 'Texto exatamente como o cliente escreveu.',
 *     carro: 'Comprou um Onix 2020',   // opcional
 *     foto: 'maria.jpg',               // opcional, arquivo em src/assets/depoimentos/
 *   },
 */
export interface Depoimento {
  nome: string;
  cidade?: string;
  texto: string;
  carro?: string;
  foto?: string;
}

export const depoimentos: Depoimento[] = [];
