import { empresa } from '../data/empresa';

/** Monta o link wa.me (abre o app no celular e o WhatsApp Web no computador). */
export function buildWhatsAppUrl(mensagem?: string): string {
  const base = `https://wa.me/${empresa.whatsapp}`;
  return mensagem ? `${base}?text=${encodeURIComponent(mensagem)}` : base;
}

export const mensagens = {
  geral: 'Olá, Lu Veículos! Vim pelo site e gostaria de mais informações.',

  financiamento:
    'Olá, Lu Veículos! Gostaria de fazer uma simulação de financiamento. Tenho interesse em: ',

  buscaPersonalizada:
    'Olá, Lu Veículos! Não encontrei no site o veículo que procuro. Estou buscando: ',

  interesseVeiculo(v: {
    titulo: string;
    anos: string;
    kmTexto: string;
    precoTexto: string;
    id: string;
  }): string {
    const detalhes = [v.kmTexto, v.precoTexto].filter((t) => t !== 'Consulte');
    const extra = detalhes.length ? `, ${detalhes.join(', ')}` : '';
    const pergunta = v.precoTexto === 'Consulte' ? 'Ainda está disponível? Qual o valor?' : 'Ainda está disponível?';
    return `Olá, Lu Veículos! Tenho interesse no *${v.titulo} ${v.anos}*${extra} (ref. ${v.id}). ${pergunta}`;
  },

  avaliacao(d: {
    nome: string;
    interesse: 'vender' | 'trocar';
    marca: string;
    modelo: string;
    ano: string;
    km: string;
    conservacao: string;
    carroDesejado?: string;
    observacoes?: string;
  }): string {
    const linhas = [
      `Olá, Lu Veículos! Meu nome é ${d.nome}.`,
      d.interesse === 'vender'
        ? 'Quero *VENDER* meu veículo. Seguem os dados para avaliação:'
        : 'Quero *TROCAR* meu veículo. Seguem os dados para avaliação:',
      '',
      `• Marca: ${d.marca}`,
      `• Modelo: ${d.modelo}`,
      `• Ano: ${d.ano}`,
      `• Quilometragem: ${d.km} km`,
      `• Estado de conservação: ${d.conservacao}`,
    ];
    if (d.interesse === 'trocar') {
      linhas.push(`• Veículo de interesse: ${d.carroDesejado || 'ainda não escolhi'}`);
    }
    if (d.observacoes?.trim()) {
      linhas.push(`• Observações: ${d.observacoes.trim()}`);
    }
    linhas.push('', 'Posso enviar fotos do veículo por aqui.');
    return linhas.join('\n');
  },
};
