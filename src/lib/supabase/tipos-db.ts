/**
 * Tipos do banco. Escrito à mão no mesmo formato do gerador oficial; depois de criar o
 * projeto no Supabase, regenere com:  npm run db:tipos
 */
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

type TipoVeiculo = 'carro' | 'moto';
type CategoriaVeiculo = 'Hatch' | 'Sedã' | 'SUV' | 'Picape' | 'Perua' | 'Utilitário' | 'Moto';
type Cambio = 'Manual' | 'Automático' | 'Automatizado' | 'CVT' | 'Semiautomático';
type Combustivel = 'Flex' | 'Gasolina' | 'Etanol' | 'Diesel' | 'Híbrido' | 'Elétrico';
type StatusVeiculo = 'disponivel' | 'reservado' | 'vendido';
type TipoLead = 'interesse_veiculo' | 'avaliacao_venda' | 'avaliacao_troca';
type StatusLead = 'novo' | 'negociacao' | 'vendido' | 'perdido';

export type Database = {
  public: {
    Tables: {
      equipe: {
        Row: { user_id: string; nome: string; criado_em: string };
        Insert: { user_id: string; nome: string; criado_em?: string };
        Update: { user_id?: string; nome?: string; criado_em?: string };
        Relationships: [];
      };
      veiculos: {
        Row: {
          id: string;
          slug: string;
          tipo: TipoVeiculo;
          categoria: CategoriaVeiculo | null;
          marca: string;
          modelo: string;
          versao: string | null;
          ano_fabricacao: number;
          ano_modelo: number;
          km: number | null;
          cambio: Cambio | null;
          combustivel: Combustivel | null;
          cor: string | null;
          portas: number | null;
          preco: number | null;
          preco_promocional: number | null;
          descricao: string | null;
          opcionais: string[];
          observacao: string | null;
          destaque: boolean;
          aceita_troca: boolean;
          status: StatusVeiculo;
          vendido_em: string | null;
          criado_em: string;
          atualizado_em: string;
        };
        Insert: {
          id?: string;
          slug: string;
          tipo: TipoVeiculo;
          categoria?: CategoriaVeiculo | null;
          marca: string;
          modelo: string;
          versao?: string | null;
          ano_fabricacao: number;
          ano_modelo: number;
          km?: number | null;
          cambio?: Cambio | null;
          combustivel?: Combustivel | null;
          cor?: string | null;
          portas?: number | null;
          preco?: number | null;
          preco_promocional?: number | null;
          descricao?: string | null;
          opcionais?: string[];
          observacao?: string | null;
          destaque?: boolean;
          aceita_troca?: boolean;
          status?: StatusVeiculo;
          vendido_em?: string | null;
          criado_em?: string;
          atualizado_em?: string;
        };
        Update: Partial<Database['public']['Tables']['veiculos']['Insert']>;
        Relationships: [];
      };
      veiculo_fotos: {
        Row: {
          id: string;
          veiculo_id: string;
          caminho: string;
          ordem: number;
          largura: number | null;
          altura: number | null;
          criado_em: string;
        };
        Insert: {
          id?: string;
          veiculo_id: string;
          caminho: string;
          ordem?: number;
          largura?: number | null;
          altura?: number | null;
          criado_em?: string;
        };
        Update: Partial<Database['public']['Tables']['veiculo_fotos']['Insert']>;
        Relationships: [
          {
            foreignKeyName: 'veiculo_fotos_veiculo_id_fkey';
            columns: ['veiculo_id'];
            isOneToOne: false;
            referencedRelation: 'veiculos';
            referencedColumns: ['id'];
          },
        ];
      };
      leads: {
        Row: {
          id: string;
          tipo: TipoLead;
          veiculo_id: string | null;
          veiculo_descricao: string | null;
          nome: string | null;
          telefone: string | null;
          dados: Json;
          origem: string | null;
          status: StatusLead;
          observacao: string | null;
          criado_em: string;
          atualizado_em: string;
        };
        Insert: {
          id?: string;
          tipo: TipoLead;
          veiculo_id?: string | null;
          veiculo_descricao?: string | null;
          nome?: string | null;
          telefone?: string | null;
          dados?: Json;
          origem?: string | null;
          status?: StatusLead;
          observacao?: string | null;
          criado_em?: string;
          atualizado_em?: string;
        };
        Update: Partial<Database['public']['Tables']['leads']['Insert']>;
        Relationships: [
          {
            foreignKeyName: 'leads_veiculo_id_fkey';
            columns: ['veiculo_id'];
            isOneToOne: false;
            referencedRelation: 'veiculos';
            referencedColumns: ['id'];
          },
        ];
      };
    };
    Views: { [_ in never]: never };
    Functions: {
      eh_equipe: { Args: Record<PropertyKey, never>; Returns: boolean };
    };
    Enums: {
      tipo_veiculo: TipoVeiculo;
      categoria_veiculo: CategoriaVeiculo;
      cambio: Cambio;
      combustivel: Combustivel;
      status_veiculo: StatusVeiculo;
      tipo_lead: TipoLead;
      status_lead: StatusLead;
    };
    CompositeTypes: { [_ in never]: never };
  };
};

export type Tabela<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Row'];
export type Enum<T extends keyof Database['public']['Enums']> = Database['public']['Enums'][T];
