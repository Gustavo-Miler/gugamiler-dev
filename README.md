# gugamiler.dev

Portfólio de **Guga Miler** — desenvolvedor full stack: sistemas sob medida, apps desktop e web e ferramentas com agentes de IA.

Site estático em **Astro 5**, hospedado na **Cloudflare** (Workers Assets), domínio `gugamiler.dev`.

> **Privacidade:** todo conteúdo visual deste repo usa **dados 100% fictícios**
> (empresa, nomes, preços, volumes e lotes inventados). Nenhum dado real de
> cliente, código proprietário, chave ou URL interna entra neste repositório.
> O seed fictício que gera as telas está em [`scripts/mock-seed.json`](scripts/mock-seed.json).

## Estrutura

```text
gugamiler-dev/
├── astro.config.mjs         # site: https://gugamiler.dev, output: 'static'
├── wrangler.jsonc           # Workers Assets apontando para ./dist
├── public/
│   └── favicon.svg
├── scripts/
│   └── mock-seed.json       # seed fictício (nunca dados reais)
└── src/
    ├── assets/cases/        # prints/mockups anonimizados (otimizados no build)
    ├── content.config.ts    # coleção "cases" (glob + schema Zod)
    ├── content/cases/       # um arquivo .md por case
    ├── components/          # comparador, quadro de agentes, contato e ícones
    ├── data/contact.ts      # WhatsApp, e-mail e redes
    ├── layouts/BaseLayout.astro
    ├── pages/
    │   ├── index.astro      # abertura + cases em destaque
    │   └── cases/[slug].astro
    └── styles/global.css
```

## Rodando localmente

```bash
npm install
npm run dev        # http://localhost:4321
```

Build de produção:

```bash
npm run build      # gera ./dist
npm run preview    # serve o build localmente
```

## Adicionando um novo case

1. Crie `src/content/cases/meu-novo-case.md` com o frontmatter obrigatório:

   ```yaml
   ---
   title: "Título do case"
   summary: "Resumo de 2–3 linhas."
   role: "Seu papel no projeto"
   period: "ago–nov/2026"
   status: "em produção"        # em produção | em beta | entregue | em desenvolvimento | pausado
   stack: ["Postgres + RLS", "PWA"]
   changesTitle: "Antes e depois"   # opcional
   changes: [{ before: "Como era", after: "Como ficou" }]
   visual: "board"              # opcional: board (quadro de agentes) | compare (planilha e sistema)
   metrics: [{ value: "5", label: "papéis de acesso" }]  # opcional
   featured: true               # aparece na home
   hero: "../../assets/cases/minha-tela.png"
   heroAlt: "Descrição da tela"
   cover: "../../assets/cases/outra-tela.png"  # opcional, imagem na home
   date: 2026-11-30
   ---
   ```

   O schema completo fica em `src/content.config.ts`. `featured: true` coloca o
   case em destaque na home (com ordenação por `date`).

2. O corpo do Markdown vira a página em `/cases/meu-novo-case/`.
   Diagramas são suportados via bloco ` ```mermaid ` (renderizado no navegador).

3. Se o case tiver telas, salve os PNGs em `src/assets/cases/` e referencie com
   `![descrição](../../assets/cases/arquivo.png)`.

## Deploy na Cloudflare

O domínio `gugamiler.dev` já está no Cloudflare Registrar.

1. Instale e autentique o Wrangler:

   ```bash
   npx wrangler login
   ```

2. Publique (Workers Assets, build estático em `./dist`):

   ```bash
   npm run build
   npx wrangler deploy
   ```

3. No dashboard da Cloudflare, confirme que o custom domain `gugamiler.dev`
   está vinculado ao Worker `gugamiler-dev`.

CI opcional: um workflow de GitHub Actions com `npm run build && npx wrangler
deploy` usando `CLOUDFLARE_API_TOKEN` como secret.

## Cuidados de privacidade (checklist antes de publicar)

- Nenhuma referência a clientes, pessoas, preços ou volumes reais no diff.
- Telas sempre geradas a partir de dados fictícios (`scripts/mock-seed.json`).
- O único contato esperado na busca abaixo é o e-mail público do Guga, em
  `src/data/contact.ts`.
- Procurar termos sensíveis antes de commit (ajuste os termos à esquerda
  conforme o projeto — nunca deixe nomes reais de clientes no repo):

  ```bash
  git grep -n -i -E "NOME_DO_CLIENTE|MARCA_REAL|supabase\.co|eyJ[A-Za-z0-9_-]+|sk-[A-Za-z0-9]{20,}|@gmail|@hotmail|@outlook|api[_-]?key"
  ```

## Licença

Conteúdo e marca © Guga Miler. Código do site sob MIT — mas os cases descrevem
projetos de clientes: nenhum código proprietário é publicado aqui.
