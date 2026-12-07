# Como atualizar o estoque da Lu Veículos

Desde dezembro de 2026, o estoque é gerenciado pelo **painel**. Não é preciso mexer no código.

**Endereço:** https://lu-veiculos.vercel.app/admin/ (funciona no celular)
**Login:** e-mail e senha cadastrados no Supabase. Esqueceu a senha? Use o link "Esqueci minha senha" na tela de login.

Depois de salvar qualquer alteração, o site se atualiza sozinho em **cerca de 2 minutos**.

---

## Estoque

- **Cadastrar:** Estoque → **+ Cadastrar** → preencha os dados → **Adicionar fotos** → **Salvar**.
- **Fotos:** pode tirar na hora ou escolher da galeria (até 20 por veículo). O painel reduz as fotos antes de enviar.
  - ▲ ▼ mudam a ordem · ★ escolhe a capa · ✕ remove.
  - As mudanças nas fotos só valem depois de tocar em **Salvar**.
- **Vendido:** abra o veículo → Situação **Vendido** → **Salvar**. Ele some do site, mas continua no painel.
- **Reservado:** aparece no site com o selo "Reservado".
- **Excluir:** só quando o cadastro foi feito por engano. Para veículo vendido, prefira marcar como **Vendido**.
- **Preço:** pode ser preenchido para controle interno, mas o site **não mostra preços**. Para passar a mostrar, troque `mostrarPrecos: false` para `true` em `src/data/empresa.ts`.

## Contatos

Ficam registrados os toques em **"Tenho interesse"** e os envios do **formulário de avaliação** (vender ou trocar).

- Situações: **Novo**, **Em negociação**, **Vendido** e **Perdido**, mais um campo de observação.
- O **Resumo** mostra os contatos da semana e do mês e os veículos mais procurados.

## Dar ou tirar acesso ao painel

1. Supabase → **Authentication → Users → Add user**: informe o e-mail e a senha e marque "Auto confirm user".
2. No computador, dentro da pasta `lu-veiculos`:
   - liberar: `npm run equipe:adicionar -- email@exemplo.com "Nome"`
   - remover: `npm run equipe:remover -- email@exemplo.com`

   Esses comandos usam as chaves do arquivo `.env.migracao`, que fica só no computador e nunca vai para o GitHub.

## Para quem for mexer no código

- **Banco:** Supabase, com as estruturas e regras de segurança em `supabase/migrations/`. Para testar as regras: `npm run db:testar-seguranca`.
- **Site:** é gerado na publicação, lendo o banco (`src/lib/estoque-fonte.ts`). Sem as variáveis `PUBLIC_SUPABASE_*`, ele usa o arquivo antigo `src/data/veiculos.ts`, que está desatualizado e serve só de reserva.
- **Variáveis na Vercel:** `PUBLIC_SUPABASE_URL`, `PUBLIC_SUPABASE_ANON_KEY`, `VERCEL_DEPLOY_HOOK_URL` (secreta) e `CRON_SECRET` (secreta).
