/**
 * Dados da empresa — fonte única usada no site inteiro (header, rodapé, mapa, SEO, schema.org).
 * Para mudar telefone, endereço, horário ou redes, edite somente aqui.
 */

export type DiaSemana =
  | 'Monday'
  | 'Tuesday'
  | 'Wednesday'
  | 'Thursday'
  | 'Friday'
  | 'Saturday'
  | 'Sunday';

export interface Horario {
  /** Texto exibido no site */
  rotulo: string;
  abre: string;
  fecha: string;
  /** Dias em inglês, usados no schema.org (Google) */
  dias: DiaSemana[];
}

export const empresa = {
  /** false = o site mostra "Consulte" mesmo que o preço esteja cadastrado no painel (pedido da loja). */
  mostrarPrecos: false,
  nome: 'Lu Veículos',
  descricaoCurta: 'Compra, venda e troca de veículos seminovos e usados em Orlândia-SP.',

  /** Somente números, com DDI 55 + DDD. */
  whatsapp: '5516994056975',
  telefoneExibicao: '(16) 99405-6975',
  telefoneSchema: '+55-16-99405-6975',

  endereco: {
    logradouro: 'Av. 15, 214',
    bairro: 'Jd. Nova Orlândia',
    cidade: 'Orlândia',
    uf: 'SP',
    // TODO(cliente): confirmar o CEP exato da loja.
    cep: '',
    pais: 'BR',
  },

  // TODO(cliente): coordenadas exatas da loja (copie do Google Maps: botão direito no pino > primeiro item).
  // Enquanto vazio, o mapa localiza pelo endereço e o schema.org não envia "geo".
  geo: null as { lat: number; lng: number } | null,

  horarios: [
    {
      rotulo: 'Segunda a sexta',
      abre: '08:00',
      fecha: '18:00',
      dias: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    },
    {
      rotulo: 'Sábado',
      abre: '08:00',
      fecha: '12:00',
      dias: ['Saturday'],
    },
  ] as Horario[],

  redes: {
    /** Perfis do Instagram, na ordem em que aparecem no rodapé. */
    instagram: [
      { url: 'https://www.instagram.com/lu.veiculos/', usuario: '@lu.veiculos' },
      { url: 'https://www.instagram.com/veiculoslu/', usuario: '@veiculoslu' },
    ],
    facebook: 'https://www.facebook.com/lu.veiculos.566',
  },

  // TODO(cliente): link do Perfil da Empresa no Google (opcional).
  googleMeuNegocio: '',

  // TODO(cliente): CNPJ e razão social (opcional — aparece no rodapé e passa confiança).
  cnpj: '',
  razaoSocial: '',

  /** Cidades atendidas — reforça o SEO local. */
  areaAtendida: ['Orlândia', 'Sales Oliveira', 'Nuporanga', 'Morro Agudo', 'São Joaquim da Barra'],
} as const;

export const enderecoCompleto = `${empresa.endereco.logradouro} - ${empresa.endereco.bairro}, ${empresa.endereco.cidade} - ${empresa.endereco.uf}`;
