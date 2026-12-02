# Lu Veículos: landing page

Site da Lu Veículos (Orlândia-SP), feito para gerar contatos no WhatsApp em três frentes: **comprar**, **vender** e **trocar**.

**Stack:** Astro 7 (HTML estático) + ilhas React 19 (filtro do estoque e formulário) + TypeScript + Tailwind CSS 4. Não tem backend: tudo vira link `wa.me` com mensagem pronta.

> Para atualizar o estoque, veja **[COMO-ATUALIZAR-ESTOQUE.md](COMO-ATUALIZAR-ESTOQUE.md)**.

## Rodar no computador

Requer Node.js 22.23 ou mais recente (a Vercel já usa uma versão compatível por padrão).

```sh
npm install
npm run dev       # http://localhost:4321 (atualiza ao salvar)
npm run build     # checa tipos e gera o site final em dist/ (falha se faltar foto ou houver dado inválido)
npm run preview   # serve o dist/ para testar o build
npm run check     # checagem de tipos
```

## Onde fica cada coisa

```
src/
├─ data/          ← CONTEÚDO: veiculos.ts, empresa.ts, faq.ts, depoimentos.ts, diferenciais.ts
├─ assets/
│  ├─ veiculos/   ← fotos dos carros (otimizadas automaticamente no build)
│  └─ brand/      ← imagem "foto em breve"
├─ components/
│  ├─ sections/   ← uma seção da página por arquivo (Hero, Destaques, Estoque, ...)
│  ├─ veiculos/   ← VehicleCard.tsx (card) e InventoryFilter.tsx (filtro, ilha React)
│  ├─ forms/      ← EvaluationForm.tsx ("Avalie seu carro", ilha React)
│  ├─ layout/     ← Header, Footer, botão flutuante, SEO (meta tags + JSON-LD)
│  └─ ui/         ← Icon, Logo, WhatsAppButton, SectionTitle
├─ lib/           ← whatsapp.ts (mensagens), schema.ts (schema.org), format.ts, marca.ts (logo vetorial)
├─ layouts/       ← BaseLayout.astro
└─ pages/         ← index.astro, 404.astro, robots.txt.ts
scripts/gerar-imagens.mjs   ← gera og-image, ícones e fotos ilustrativas
```

**Mensagens do WhatsApp:** todas estão em `src/lib/whatsapp.ts`. Todo link de WhatsApp tem um atributo `data-lead` (`hero`, `veiculo`, `financiamento`, `flutuante`...), pronto para medir cliques se um dia houver Google Analytics/Meta Pixel.

**Filtro compartilhável:** o estado do filtro vai para a URL. Exemplo: `https://lu-veiculos.vercel.app/?marca=Jeep&categoria=SUV#estoque`. Dá para mandar esse link no Instagram ou no WhatsApp.

## Imagens da marca

```sh
npm run gerar:imagens                # recria og-image.jpg, favicon.svg, ícones e "foto em breve"
npm run gerar:imagens -- --exemplos  # também cria fotos ilustrativas para carros sem foto (nunca sobrescreve)
```

O logo foi **redesenhado em vetor** (`src/lib/marca.ts`) a partir da imagem de 150×150 px disponível. Se existir o arquivo original (SVG/AI/CDR), troque os traços ali e rode `npm run gerar:imagens`.

## Deploy gratuito na Vercel

1. Crie uma conta em <https://github.com> e outra em <https://vercel.com> (entre com o GitHub).
2. No GitHub, crie um repositório **vazio** (pode ser privado), por exemplo `lu-veiculos`.
3. Nesta pasta, crie o histórico e envie o código (as duas primeiras linhas só na primeira vez no computador):
   ```sh
   git config --global user.name "Seu Nome"
   git config --global user.email "seu@email.com"
   git init -b main
   git add .
   git commit -m "Site Lu Veículos"
   git remote add origin https://github.com/SEU-USUARIO/lu-veiculos.git
   git push -u origin main
   ```
4. Na Vercel: **Add New… → Project → Import** o repositório. O framework "Astro" é detectado sozinho
   (build `npm run build`, saída `dist`). Clique em **Deploy**.
5. Em **Settings → Domains**, ajuste o subdomínio para `lu-veiculos.vercel.app` (ou o nome disponível).
   **Se o nome for outro**, altere `SITE_URL` em `astro.config.mjs`. É o único lugar: canonical, Open Graph,
   sitemap, robots e schema.org usam esse valor.
6. A partir daí, **todo commit no GitHub publica o site sozinho** (inclusive edições feitas pelo navegador).

### Depois de publicar

- Cole o link numa conversa do WhatsApp para conferir o preview (imagem + título). Se o WhatsApp mostrar um preview antigo, teste em <https://developers.facebook.com/tools/debug/>.
- Valide os dados estruturados em <https://search.google.com/test/rich-results>.
- Cadastre o site no [Google Search Console](https://search.google.com/search-console) e envie `sitemap-index.xml`.
- Crie ou atualize o **Perfil da Empresa no Google** com **exatamente** o mesmo nome, endereço e telefone do site. Para busca local, é o que mais pesa.

### Domínio próprio (futuro)

Registre, por exemplo, `luveiculos.com.br` no [registro.br](https://registro.br). Depois adicione em **Vercel → Settings → Domains**, configure o DNS conforme a Vercel indicar e troque `SITE_URL` em `astro.config.mjs`.
