export type Cambio = 'Manual' | 'Automático' | 'Automatizado' | 'CVT' | 'Semiautomático';
export type Combustivel = 'Flex' | 'Gasolina' | 'Etanol' | 'Diesel' | 'Híbrido' | 'Elétrico';
export type Categoria = 'Hatch' | 'Sedã' | 'SUV' | 'Picape' | 'Perua' | 'Utilitário' | 'Moto';
export type Status = 'disponivel' | 'reservado' | 'vendido';

export interface FotoRemota {
  url: string;
  largura: number;
  altura: number;
}

export interface Veiculo {
  /** Identificador único, sem espaços. Ex.: "onix-lt-2020". Aparece na mensagem do WhatsApp como referência. */
  id: string;
  marca: string;
  modelo: string;
  /** Ex.: "1.0 LT Turbo" */
  versao?: string;
  anoFabricacao: number;
  anoModelo: number;
  /** Quilometragem, só números. Ex.: 45000. Se não souber, deixe sem (o site mostra "Consulte"). */
  km?: number;
  /** Se o anúncio não informar, deixe sem (o site mostra "Consulte"). */
  cambio?: Cambio;
  /** Se o anúncio não informar, deixe sem (o site mostra "Consulte"). */
  combustivel?: Combustivel;
  categoria?: Categoria;
  cor?: string;
  portas?: number;
  /** Preço em reais, só números. Use null para exibir "Consulte". */
  preco: number | null;
  /** Se preenchido, o card mostra "de R$ preco por R$ precoPromocional". */
  precoPromocional?: number;
  /** Nomes dos arquivos em src/assets/veiculos/. A primeira foto é a capa. */
  fotos: string[];
  /** Fotos vindas do banco (Supabase Storage), já na ordem; a primeira é a capa. Tem prioridade sobre "fotos". */
  fotosRemotas?: FotoRemota[];
  /** Id do veículo no banco (uuid). Só existe quando o estoque vem do Supabase. */
  dbId?: string;
  /** Texto livre exibido na página do veículo. */
  descricao?: string;
  /** Texto alternativo da foto (acessibilidade). Se vazio, é gerado automaticamente. */
  descricaoFoto?: string;
  /** true = aparece na seção "Destaques". */
  destaque?: boolean;
  /** Padrão: 'disponivel'. 'vendido' some do site; 'reservado' ganha um selo. */
  status?: Status;
  opcionais?: string[];
  /** Ex.: "Único dono", "Revisado na concessionária" */
  observacao?: string;
  /** Padrão: true */
  aceitaTroca?: boolean;
}

/** Dados já prontos para exibição (fotos otimizadas, textos formatados, link do WhatsApp). */
export interface VeiculoCard {
  id: string;
  /** Id no banco (uuid), usado para ligar o lead ao veículo */
  dbId?: string;
  /** Endereço da página do veículo, ex.: "/veiculos/corolla-xei-2025/" */
  url: string;
  marca: string;
  /** "Chevrolet Onix" */
  nome: string;
  /** "Chevrolet Onix 1.0 LT Turbo" */
  titulo: string;
  versao?: string;
  anos: string;
  anoFabricacao: number;
  anoModelo: number;
  km: number | null;
  kmTexto: string;
  cambio?: Cambio;
  combustivel?: Combustivel;
  categoria?: Categoria;
  preco: number | null;
  precoFinal: number | null;
  precoTexto: string;
  precoAntigoTexto?: string;
  reservado: boolean;
  aceitaTroca: boolean;
  observacao?: string;
  whatsappUrl: string;
  foto: {
    src: string;
    srcsetWebp: string;
    srcsetAvif: string;
    width: number;
    height: number;
    alt: string;
  };
}
