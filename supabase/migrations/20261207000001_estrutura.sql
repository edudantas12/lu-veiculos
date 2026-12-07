-- =====================================================================
-- Lu Veículos — estrutura do banco (estoque, fotos, leads, equipe)
-- =====================================================================

-- Listas fixas -----------------------------------------------------------
create type public.tipo_veiculo as enum ('carro', 'moto');
create type public.categoria_veiculo as enum ('Hatch', 'Sedã', 'SUV', 'Picape', 'Perua', 'Utilitário', 'Moto');
create type public.cambio as enum ('Manual', 'Automático', 'Automatizado', 'CVT', 'Semiautomático');
create type public.combustivel as enum ('Flex', 'Gasolina', 'Etanol', 'Diesel', 'Híbrido', 'Elétrico');
create type public.status_veiculo as enum ('disponivel', 'reservado', 'vendido');
create type public.tipo_lead as enum ('interesse_veiculo', 'avaliacao_venda', 'avaliacao_troca');
create type public.status_lead as enum ('novo', 'negociacao', 'vendido', 'perdido');

-- Atualiza "atualizado_em" sozinho -------------------------------------------
create or replace function public.tocar_atualizado_em()
returns trigger language plpgsql as $$
begin
  new.atualizado_em := now();
  return new;
end $$;

-- Equipe: quem pode usar o painel ------------------------------------------
create table public.equipe (
  user_id   uuid primary key references auth.users (id) on delete cascade,
  nome      text not null check (char_length(nome) between 1 and 80),
  criado_em timestamptz not null default now()
);

-- Veículos -------------------------------------------------------------------
create table public.veiculos (
  id                uuid primary key default gen_random_uuid(),
  slug              text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 100),
  tipo              public.tipo_veiculo not null,
  categoria         public.categoria_veiculo,
  marca             text not null check (char_length(marca) between 1 and 40),
  modelo            text not null check (char_length(modelo) between 1 and 60),
  versao            text check (char_length(versao) <= 80),
  ano_fabricacao    smallint not null check (ano_fabricacao between 1950 and 2100),
  ano_modelo        smallint not null check (ano_modelo between 1950 and 2100),
  km                integer check (km >= 0 and km <= 2000000),
  cambio            public.cambio,
  combustivel       public.combustivel,
  cor               text check (char_length(cor) <= 30),
  portas            smallint check (portas between 0 and 6),
  preco             numeric(12, 2) check (preco > 0),
  preco_promocional numeric(12, 2) check (preco_promocional > 0),
  descricao         text check (char_length(descricao) <= 3000),
  opcionais         text[] not null default '{}' check (cardinality(opcionais) <= 60),
  observacao        text check (char_length(observacao) <= 120),
  destaque          boolean not null default false,
  aceita_troca      boolean not null default true,
  status            public.status_veiculo not null default 'disponivel',
  vendido_em        timestamptz,
  criado_em         timestamptz not null default now(),
  atualizado_em     timestamptz not null default now(),
  constraint ano_modelo_coerente check (ano_modelo between ano_fabricacao and ano_fabricacao + 1),
  -- moto só pode ter categoria "Moto"; carro nunca tem categoria "Moto"
  constraint categoria_coerente check (categoria is null or (tipo = 'moto') = (categoria = 'Moto'))
);
create index veiculos_status_idx on public.veiculos (status);

create trigger veiculos_atualizado_em before update on public.veiculos
  for each row execute function public.tocar_atualizado_em();

-- Marca a data de venda automaticamente
create or replace function public.marcar_vendido_em()
returns trigger language plpgsql as $$
begin
  if new.status = 'vendido' and (tg_op = 'INSERT' or old.status is distinct from 'vendido') then
    new.vendido_em := now();
  elsif new.status <> 'vendido' then
    new.vendido_em := null;
  end if;
  return new;
end $$;
create trigger veiculos_vendido_em before insert or update of status on public.veiculos
  for each row execute function public.marcar_vendido_em();

-- Fotos (a capa é a de menor "ordem") ---------------------------------------
create table public.veiculo_fotos (
  id         uuid primary key default gen_random_uuid(),
  veiculo_id uuid not null references public.veiculos (id) on delete cascade,
  caminho    text not null unique check (char_length(caminho) <= 300),
  ordem      smallint not null default 0 check (ordem >= 0),
  largura    integer check (largura > 0),
  altura     integer check (altura > 0),
  criado_em  timestamptz not null default now()
);
create index veiculo_fotos_veiculo_idx on public.veiculo_fotos (veiculo_id, ordem);

-- Leads ----------------------------------------------------------------------
create table public.leads (
  id                uuid primary key default gen_random_uuid(),
  tipo              public.tipo_lead not null,
  veiculo_id        uuid references public.veiculos (id) on delete set null,
  veiculo_descricao text check (char_length(veiculo_descricao) <= 200),
  nome              text check (char_length(nome) <= 100),
  telefone          text check (telefone ~ '^[0-9]{10,13}$'),
  dados             jsonb not null default '{}'::jsonb
                    check (jsonb_typeof(dados) = 'object' and pg_column_size(dados) <= 4000),
  origem            text check (char_length(origem) <= 200),
  status            public.status_lead not null default 'novo',
  observacao        text check (char_length(observacao) <= 2000),
  criado_em         timestamptz not null default now(),
  atualizado_em     timestamptz not null default now()
);
create index leads_criado_em_idx on public.leads (criado_em desc);
create index leads_veiculo_idx on public.leads (veiculo_id);

create trigger leads_atualizado_em before update on public.leads
  for each row execute function public.tocar_atualizado_em();
