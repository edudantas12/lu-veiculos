/**
 * Diferenciais exibidos no topo do site. Só liste o que a loja realmente oferece.
 * Ícones disponíveis: veja src/components/ui/Icon.astro
 */
export interface Diferencial {
  titulo: string;
  texto: string;
  icone: 'check' | 'shield' | 'money' | 'swap';
}

export const diferenciais: Diferencial[] = [
  { titulo: 'Veículos revisados', texto: 'Todo veículo passa por revisão antes de ir para o pátio.', icone: 'check' },
  { titulo: 'Com garantia', texto: 'Você compra com segurança e tranquilidade.', icone: 'shield' },
  { titulo: 'Financiamento facilitado', texto: 'Simulação rápida, direto pelo WhatsApp.', icone: 'money' },
  { titulo: 'Compra, venda e troca', texto: 'Seu veículo atual pode entrar no negócio.', icone: 'swap' },
];
