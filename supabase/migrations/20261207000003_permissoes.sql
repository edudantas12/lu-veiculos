-- =====================================================================
-- Permissões de acesso às tabelas (projetos Supabase novos não concedem
-- automaticamente). Quem vê/edita cada LINHA continua decidido pelo RLS.
-- =====================================================================
grant usage on schema public to anon, authenticated, service_role;

-- Visitante: lê estoque e cria leads (só as colunas permitidas)
grant select on public.veiculos, public.veiculo_fotos to anon;
grant insert (tipo, veiculo_id, veiculo_descricao, nome, telefone, dados, origem) on public.leads to anon;

-- Usuário logado (o RLS limita tudo à equipe)
grant select, insert, update, delete on public.veiculos, public.veiculo_fotos, public.leads to authenticated;
grant select on public.equipe to authenticated;

-- Scripts do computador (chave secreta)
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;
