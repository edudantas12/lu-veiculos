const moeda = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  maximumFractionDigits: 0,
});

const numero = new Intl.NumberFormat('pt-BR');

/** 72900 → "R$ 72.900" | null → "Consulte" */
export function formatPreco(valor: number | null | undefined): string {
  if (valor == null) return 'Consulte';
  // Intl usa espaço não separável; trocamos por espaço comum para a mensagem do WhatsApp ficar limpa.
  return moeda.format(valor).replace(/ /g, ' ');
}

/** 45000 → "45.000 km" */
export function formatKm(km: number): string {
  return `${numero.format(km)} km`;
}

/** Só dígitos → "45.000". Usado na máscara do campo de km. */
export function formatMilhar(digitos: string): string {
  const limpo = digitos.replace(/\D/g, '');
  return limpo ? numero.format(Number(limpo)) : '';
}

/** 2019, 2020 → "2019/2020" | 2021, 2021 → "2021" */
export function formatAnos(fabricacao: number, modelo: number): string {
  return fabricacao === modelo ? String(modelo) : `${fabricacao}/${modelo}`;
}
