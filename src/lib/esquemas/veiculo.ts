/** Regras do cadastro de veículo no painel (as mesmas que o banco exige). */
import { z } from 'zod';

export const TIPOS = ['carro', 'moto'] as const;
export const CATEGORIAS_CARRO = ['Hatch', 'Sedã', 'SUV', 'Picape', 'Perua', 'Utilitário'] as const;
export const CAMBIOS = ['Manual', 'Automático', 'Automatizado', 'CVT', 'Semiautomático'] as const;
export const COMBUSTIVEIS = ['Flex', 'Gasolina', 'Etanol', 'Diesel', 'Híbrido', 'Elétrico'] as const;
export const STATUS = ['disponivel', 'reservado', 'vendido'] as const;

export const ROTULO_STATUS: Record<(typeof STATUS)[number], string> = {
  disponivel: 'Disponível',
  reservado: 'Reservado',
  vendido: 'Vendido',
};

const anoMax = new Date().getFullYear() + 1;
const textoOpcional = (max: number, nome: string) =>
  z
    .string()
    .trim()
    .max(max, `${nome}: no máximo ${max} letras`)
    .transform((v) => (v === '' ? null : v));
const numeroOpcional = (nome: string, max: number) =>
  z
    .string()
    .transform((v) => v.replace(/\D/g, ''))
    .refine((v) => v === '' || Number(v) <= max, `${nome} muito alto`)
    .transform((v) => (v === '' ? null : Number(v)));

/** Valores do formulário (tudo texto, como vem dos campos) → dados prontos para o banco. */
export const esquemaFormVeiculo = z
  .object({
    tipo: z.enum(TIPOS, { message: 'Escolha carro ou moto' }),
    categoria: z.string(),
    marca: z.string().trim().min(1, 'Informe a marca').max(40, 'Marca muito longa'),
    modelo: z.string().trim().min(1, 'Informe o modelo').max(60, 'Modelo muito longo'),
    versao: textoOpcional(80, 'Versão'),
    ano_fabricacao: z.coerce
      .number({ message: 'Informe o ano de fabricação' })
      .int()
      .min(1950, 'Ano de fabricação inválido')
      .max(anoMax, 'Ano de fabricação inválido'),
    ano_modelo: z.coerce
      .number({ message: 'Informe o ano do modelo' })
      .int()
      .min(1950, 'Ano do modelo inválido')
      .max(anoMax + 1, 'Ano do modelo inválido'),
    km: numeroOpcional('Quilometragem', 2_000_000),
    cambio: z.string().transform((v) => (v === '' ? null : (v as (typeof CAMBIOS)[number]))),
    combustivel: z.string().transform((v) => (v === '' ? null : (v as (typeof COMBUSTIVEIS)[number]))),
    cor: textoOpcional(30, 'Cor'),
    portas: numeroOpcional('Portas', 6),
    preco: numeroOpcional('Preço', 99_999_999),
    descricao: textoOpcional(3000, 'Descrição'),
    opcionais: z
      .string()
      .transform((v) =>
        v
          .split(/\n|,/)
          .map((o) => o.trim())
          .filter(Boolean),
      )
      .refine((l) => l.length <= 60, 'No máximo 60 opcionais')
      .refine((l) => l.every((o) => o.length <= 60), 'Cada opcional pode ter até 60 letras'),
    observacao: textoOpcional(120, 'Destaque curto'),
    destaque: z.boolean(),
    aceita_troca: z.boolean(),
    status: z.enum(STATUS),
  })
  .superRefine((v, ctx) => {
    if (v.ano_modelo < v.ano_fabricacao || v.ano_modelo > v.ano_fabricacao + 1) {
      ctx.addIssue({
        code: 'custom',
        path: ['ano_modelo'],
        message: 'O ano do modelo deve ser igual ao de fabricação ou 1 ano a mais',
      });
    }
  })
  .transform((v) => ({
    ...v,
    categoria:
      v.tipo === 'moto'
        ? ('Moto' as const)
        : (CATEGORIAS_CARRO as readonly string[]).includes(v.categoria)
          ? (v.categoria as (typeof CATEGORIAS_CARRO)[number])
          : null,
    portas: v.tipo === 'moto' ? null : v.portas,
  }));

export type EntradaFormVeiculo = z.input<typeof esquemaFormVeiculo>;
export type DadosVeiculo = z.output<typeof esquemaFormVeiculo>;

/** "Toyota", "Corolla", "XEi 2.0", 2025 → "toyota-corolla-xei-2-0-2025" */
export function gerarSlug(partes: (string | number | null | undefined)[]): string {
  return partes
    .filter((p) => p !== null && p !== undefined && String(p).trim() !== '')
    .join(' ')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 90)
    .replace(/-+$/g, '');
}
