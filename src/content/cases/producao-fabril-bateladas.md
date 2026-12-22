---
title: "Gestão de produção por bateladas para uma fábrica de alimentos"
summary: "Sistema em produção para uma fábrica de pequeno porte: bateladas, custo por kg, insumos com preço congelado por dia, reprocesso de sobras e acesso por papel — usado no chão de fábrica e no escritório desde ago/2026."
role: "Desenvolvedor independente — levantamento, modelagem de dados, desenvolvimento, deploy, treinamento e evolução"
period: "ago–nov/2026"
status: "em produção"
stack:
  - "Postgres + RLS"
  - "RPCs SECURITY DEFINER"
  - "Edge Function (Deno/TS)"
  - "PWA (ES modules, sem bundler)"
  - "node:test"
  - "CI/CD (master/staging)"
highlights:
  - "29 tabelas e ~20 RPCs de escrita com autorização no servidor"
  - "156 asserções em node:test, incluindo golden masters de fichas reais"
  - "176 commits em ~3,5 meses, com dois ambientes e CI/CD"
  - "Preço congelado por dia: o passado não muda"
featured: true
date: 2026-11-30
hero: "/cases/fabril-lotes-mock.png"
---

## Contexto

Fábrica de alimentos de pequeno porte, com produção por **bateladas**. Antes do
sistema, a operação — produção, custo por kg, insumos, ponto e mão de obra —
vivia em planilhas: frágil, sem visibilidade diária e sem isolamento por papel.

O sistema atende **~5–10 usuários internos em 5 papéis** (dono, gerência, RH,
produção e almoxarifado), com dois perfis de uso bem diferentes:

- **Mobile no chão de fábrica** — telas com blocos grandes e toque fácil, PWA
  instalável no celular usado na esteira (layout testado até 375 px);
- **Desktop no escritório** — visões densas de custo, relatórios e gestão de
  acessos.

Está **em produção desde ago/2026**, com expansões contínuas até nov/2026.

> **Privacidade:** todas as telas deste case usam dados 100% fictícios
> (empresa, nomes, preços, volumes e lotes inventados — ex.: `Lote #MOCK-01`,
> `Insumo X`, `Farinha Tipo A`, `Operador Demo`). Nenhum dado real de cliente
> aparece aqui.

## Números verificáveis

| Métrica | Valor |
|---|---|
| Tabelas no schema | 29 |
| RPCs de escrita | ~20 |
| Edge Functions | 1 (Deno/TS) |
| Asserções em `node:test` | 156 |
| Commits | 176 em ~3,5 meses |
| Ambientes | produção + staging, com CI/CD |

Os 156 testes incluem **golden masters** gerados a partir de fichas de produção
reais: os casos de cálculo ficam travados por valores esperados, e os dados
originais **nunca** saem do repositório privado do cliente — só as asserções.

## Arquitetura

SPA estática servida como **PWA** (ES modules, sem bundler) + **Postgres com
RLS** atrás de uma camada de RPCs:

- **Escrita sempre via RPC `SECURITY DEFINER`**, com `SELECT ... FOR UPDATE`
  nas operações sensíveis a concorrência (baixa de estoque, fechamento de lote);
- **Triggers no banco** para regras que não podem depender do cliente
  (custo de mão de obra, marcação de reprocesso);
- **Autorização em duas camadas**: RLS limita a leitura e as RPCs revalidam o
  papel no servidor — esconder botão não é segurança;
- **Uma Edge Function (Deno/TS)** para gestão de acessos (criar login, trocar
  papel), isolada do fluxo normal de permissões;
- **CI/CD com dois ambientes**: `master` publica produção, `staging` publica o
  ambiente de homologação.

```mermaid
flowchart TD
    MOB["Celular no chão de fábrica<br/>PWA instalável (~375px)"] --> SPA["SPA estática<br/>ES modules, sem bundler"]
    DESK["Desktop no escritório"] --> SPA
    SPA -->|"leitura"| PG["Postgres + RLS<br/>isolamento por papel"]
    SPA -->|"escrita"| RPC["RPCs SECURITY DEFINER<br/>SELECT ... FOR UPDATE"]
    RPC --> PG
    PG -->|"triggers"| REG["Regras de negócio<br/>no banco"]
    SPA -.->|"gestão de acessos"| EF["Edge Function<br/>Deno/TS"]
    EF --> PG
    PG --> CI["CI/CD — master / staging"]
```

## Decisões & trade-offs

**Preço congelado por dia (temporal pricing).** A tabela `registro_diario_preco`
guarda o preço vigente de cada insumo por dia. Quando o preço muda, os custos
já fechados não mudam junto — o passado é imutável, e o custo por kg de um dia
antigo continua reprodutível meses depois.

**Autorização no servidor + "ban" longo em vez de `DELETE`.** Exclusão física
quebraria as chaves estrangeiras e o histórico de custos. Funcionários e
insumos são **desativados** (ban longo), nunca apagados; cada RPC revalida
papel e permissão a cada escrita.

**Reversão no mesmo dia.** Uma correção no reprocesso foi publicada e, com
dados reais, revelou **~50% de WIP rolante** — a dedução da sobra nos totais
ficou errada no acumulado. A mudança foi **revertida no mesmo dia**, o cenário
virou uma asserção de teste (golden master) e a correção definitiva só voltou
depois de validada contra o acumulado.

## Telas (simulação com dados fictícios)

![Produção por bateladas — desktop](/cases/fabril-lotes-mock.png)

*Bateladas no desktop: lotes, batidas, kg produzidos e reprocesso de sobra. Dados fictícios.*

![Insumos e estoque — desktop](/cases/fabril-estoque-mock.png)

*Preço congelado por dia e posição de estoque. Dados fictícios.*

![Custos do dia — desktop](/cases/fabril-custos-mock.png)

*Custo por kg, sobra aproveitada e mão de obra do dia. Dados fictícios.*

![Hub do dia — mobile](/cases/fabril-mobile-mock.png)

*O dia de produção em blocos grandes, pensado para o chão de fábrica. Dados fictícios.*

## Limitações & evolução

- **Cálculos divididos entre SQL e frontend** — parte das agregações vive em
  RPCs/views, parte no cliente; há tensão conhecida de manutenção e uma
  consolidação em andamento;
- **RLS heterogênea entre fases** — módulos mais antigos têm políticas mais
  simples que os novos; uniformizar é trabalho de evolução contínua;
- **Sem E2E e sem observabilidade** — a suíte de unidade/integração é forte,
  mas faltam testes de ponta a ponta e alertas;
- **Plano B de hospedagem** — por ser um build estático, há fallback
  documentado para outro host sem retrabalho de código.

## Como este case foi escrito

Nenhum dado real: empresa, nomes, preços, volumes e lotes são fictícios. O seed
que gerou as telas está em `scripts/mock-seed.json` (dados inventados, marcados
como fictícios). O código-fonte do sistema é propriedade do cliente e **não**
é publicado.
