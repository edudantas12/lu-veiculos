/**
 * Perguntas frequentes. As respostas também vão para o Google (schema.org FAQPage).
 * Revise para que reflitam exatamente as políticas da loja.
 */
export interface Pergunta {
  pergunta: string;
  resposta: string;
}

export const faq: Pergunta[] = [
  {
    pergunta: 'Quais documentos preciso para comprar um veículo?',
    resposta:
      'Para compra à vista: RG ou CNH, CPF e comprovante de residência. Para financiamento, a financeira também pode pedir comprovante de renda. Mandando uma mensagem no WhatsApp, a gente confirma a lista certinha para o seu caso.',
  },
  {
    pergunta: 'Como funciona a transferência do veículo?',
    // TODO(cliente): informar quem paga as taxas de transferência e o prazo médio.
    resposta:
      'A transferência é feita pelo documento digital (ATPV-e) junto ao Detran-SP. Nós orientamos todo o processo para que o veículo fique no seu nome com segurança. Fale com a gente para saber prazos e custos.',
  },
  {
    pergunta: 'Quais são as formas de pagamento?',
    // TODO(cliente): confirmar se aceita cartão de crédito / entrada parcelada.
    resposta:
      'Você pode pagar à vista, financiar ou usar o seu veículo atual como parte do pagamento. Também é possível combinar essas opções, por exemplo: seu veículo na troca + financiamento do restante.',
  },
  {
    pergunta: 'Vocês fazem financiamento?',
    resposta:
      'Sim. Trabalhamos com financiamento facilitado e fazemos a simulação para você pelo WhatsApp. É só informar o veículo de interesse e o valor de entrada que pretende dar.',
  },
  {
    pergunta: 'Posso dar meu veículo na troca? E se ele valer mais que o veículo que eu quero?',
    // TODO(cliente): confirmar se a loja faz "troca com troco" (devolve diferença ao cliente).
    resposta:
      'Sim, aceitamos seu veículo na troca. O valor depende da avaliação do seu veículo e do veículo escolhido. Envie os dados pelo formulário "Avalie seu veículo" e a gente monta a proposta.',
  },
  {
    pergunta: 'Os veículos têm garantia?',
    // TODO(cliente): informar prazo e cobertura da garantia (ex.: 3 meses de motor e câmbio).
    resposta:
      'Sim. Nossos veículos são revisados e saem com garantia. Consulte as condições para o veículo do seu interesse.',
  },
  {
    pergunta: 'Vocês compram meu veículo mesmo que eu não queira trocar?',
    resposta:
      'Sim. Compramos seu veículo. Preencha o formulário "Avalie seu veículo" com os dados do veículo, escolha "Vender" e a mensagem já chega pronta no nosso WhatsApp.',
  },
  {
    pergunta: 'Veículo com financiamento em aberto pode ser vendido ou trocado?',
    resposta:
      'Em muitos casos, sim: o saldo devedor é quitado na negociação. Mande os dados do veículo e da financeira pelo WhatsApp que analisamos o seu caso.',
  },
];
