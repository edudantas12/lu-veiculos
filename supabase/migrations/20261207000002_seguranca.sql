-- =====================================================================
-- Regras de segurança (Row Level Security)
-- Visitante: lê veículos visíveis (disponível/reservado) e cria leads.
-- Equipe (logado E cadastrado em public.equipe): faz tudo.
-- =====================================================================

create or replace function public.eh_equipe()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.equipe where user_id = (select auth.uid()));
$$;
revoke all on function public.eh_equipe() from public;
grant execute on function public.eh_equipe() to anon, authenticated;

alter table public.equipe        enable row level security;
alter table public.veiculos      enable row level security;
alter table public.veiculo_fotos enable row level security;
alter table public.leads         enable row level security;

-- Equipe: só a equipe vê a lista; ninguém altera pelo site (só pelo painel do Supabase)
create policy "equipe lê equipe" on public.equipe
  for select to authenticated using ((select public.eh_equipe()));

-- Veículos
create policy "público lê veículos visíveis" on public.veiculos
  for select to anon, authenticated using (status in ('disponivel', 'reservado'));
create policy "equipe lê todos os veículos" on public.veiculos
  for select to authenticated using ((select public.eh_equipe()));
create policy "equipe cria veículos" on public.veiculos
  for insert to authenticated with check ((select public.eh_equipe()));
create policy "equipe edita veículos" on public.veiculos
  for update to authenticated using ((select public.eh_equipe())) with check ((select public.eh_equipe()));
create policy "equipe exclui veículos" on public.veiculos
  for delete to authenticated using ((select public.eh_equipe()));

-- Fotos
create policy "público lê fotos de veículos visíveis" on public.veiculo_fotos
  for select to anon, authenticated using (
    exists (select 1 from public.veiculos v where v.id = veiculo_id and v.status in ('disponivel', 'reservado'))
  );
create policy "equipe lê todas as fotos" on public.veiculo_fotos
  for select to authenticated using ((select public.eh_equipe()));
create policy "equipe cria fotos" on public.veiculo_fotos
  for insert to authenticated with check ((select public.eh_equipe()));
create policy "equipe edita fotos" on public.veiculo_fotos
  for update to authenticated using ((select public.eh_equipe())) with check ((select public.eh_equipe()));
create policy "equipe exclui fotos" on public.veiculo_fotos
  for delete to authenticated using ((select public.eh_equipe()));

-- Leads: visitante só cria, sempre como "novo" e sem observação
create policy "público cria leads" on public.leads
  for insert to anon, authenticated
  with check (status = 'novo' and observacao is null);
create policy "equipe lê leads" on public.leads
  for select to authenticated using ((select public.eh_equipe()));
create policy "equipe edita leads" on public.leads
  for update to authenticated using ((select public.eh_equipe())) with check ((select public.eh_equipe()));
create policy "equipe exclui leads" on public.leads
  for delete to authenticated using ((select public.eh_equipe()));

-- Permissões de coluna: visitante só consegue gravar estes campos do lead
revoke insert, update, delete on public.leads from anon;
grant insert (tipo, veiculo_id, veiculo_descricao, nome, telefone, dados, origem) on public.leads to anon;
revoke insert, update, delete on public.veiculos, public.veiculo_fotos, public.equipe from anon;
revoke insert, update, delete on public.equipe from authenticated;

-- Fotos no Storage --------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('veiculos', 'veiculos', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

create policy "equipe envia fotos" on storage.objects
  for insert to authenticated with check (bucket_id = 'veiculos' and (select public.eh_equipe()));
create policy "equipe troca fotos" on storage.objects
  for update to authenticated using (bucket_id = 'veiculos' and (select public.eh_equipe()));
create policy "equipe apaga fotos" on storage.objects
  for delete to authenticated using (bucket_id = 'veiculos' and (select public.eh_equipe()));
-- Leitura: o bucket é público (URLs diretas). Não criamos política de SELECT para
-- impedir que visitantes listem os arquivos do bucket.
