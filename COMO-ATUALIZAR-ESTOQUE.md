# Como atualizar o estoque da Lu Veículos

Você só precisa mexer em **dois lugares**:

1. **Fotos** → pasta `src/assets/veiculos/`
2. **Dados dos carros** → arquivo `src/data/veiculos.ts`

Depois de salvar (pelo GitHub ou pelo computador), o site se atualiza sozinho na Vercel em cerca de 1 minuto.

---

## 1. Adicionar um carro

### a) Envie a foto

- Use fotos **horizontais** (deitadas), de preferência com 1600 px de largura ou mais.
- Formatos aceitos: `.jpg`, `.jpeg`, `.png`, `.webp`.
- Dê um nome **sem espaços e sem acento**, por exemplo: `onix-2020-prata.jpg`.
- Não precisa diminuir nem converter: o site gera versões leves (WebP/AVIF) sozinho.

**Pelo GitHub (navegador ou celular):** abra a pasta `src/assets/veiculos/` → **Add file** → **Upload files** → arraste a foto → **Commit changes**.

### b) Cadastre o carro

Abra `src/data/veiculos.ts`, copie um bloco inteiro `{ ... },` e cole no fim da lista (antes do `];`). Depois troque os valores:

```ts
  {
    id: 'onix-2020-prata',            // único, sem espaço e sem acento
    marca: 'Chevrolet',
    modelo: 'Onix',
    versao: '1.0 LT Turbo',           // opcional
    anoFabricacao: 2019,
    anoModelo: 2020,
    km: 45000,                        // opcional; só números, sem ponto
    cambio: 'Manual',                 // 'Manual' | 'Automático' | 'Automatizado' | 'CVT' | 'Semiautomático'
    combustivel: 'Flex',              // 'Flex' | 'Gasolina' | 'Etanol' | 'Diesel' | 'Híbrido' | 'Elétrico'
    categoria: 'Hatch',               // 'Hatch' | 'Sedã' | 'SUV' | 'Picape' | 'Perua' | 'Utilitário' | 'Moto'
    cor: 'Prata',                     // opcional
    preco: 72900,                     // só números. Use null para mostrar "Consulte"
    fotos: ['onix-2020-prata.jpg'],   // nome EXATO do arquivo da foto
    destaque: true,                   // opcional: só vale se a seção "Destaques da semana" for reativada
    observacao: 'Único dono',         // opcional: vira um selo no card
  },
```

**Atenção:**

- Textos ficam entre aspas simples: `'Chevrolet'`.
- Números ficam **sem** aspas e **sem** ponto: `45000`, não `'45.000'`.
- Cada bloco termina com `},` (com vírgula).

## 2. Carro em promoção

Mantenha `preco` com o valor antigo e adicione `precoPromocional`:

```ts
    preco: 112900,
    precoPromocional: 108900,   // o card mostra "de R$ 112.900 por R$ 108.900" e o selo "Oferta"
```

## 3. Carro reservado ou vendido

```ts
    status: 'reservado',   // continua no site, com o selo "Reservado"
    status: 'vendido',     // some do site (ou apague o bloco inteiro)
```

## 4. Se algo der errado

O site **não é publicado com erro**: se faltar uma foto ou um campo estiver errado, a Vercel mantém a versão anterior no ar e mostra a mensagem do problema na aba **Deployments**. Os erros mais comuns:

| Mensagem | O que fazer |
| --- | --- |
| `A foto "x.jpg" do veículo "y" não foi encontrada` | O nome em `fotos: [...]` está diferente do arquivo. Confira maiúsculas, acentos e extensão. |
| `O id "x" está repetido` | Dois carros com o mesmo `id`. Troque um deles. |
| `Type '"Automatica"' is not assignable...` | Valor escrito diferente do permitido (veja as opções nos comentários acima). |

## Outros textos do site

| O que mudar | Arquivo |
| --- | --- |
| Telefone, endereço, horário, redes sociais, CNPJ | `src/data/empresa.ts` |
| Perguntas frequentes | `src/data/faq.ts` |
| Depoimentos de clientes (só reais!) | `src/data/depoimentos.ts` |
| Diferenciais do topo | `src/data/diferenciais.ts` |
