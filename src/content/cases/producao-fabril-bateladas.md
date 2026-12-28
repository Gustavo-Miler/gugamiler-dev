---
title: "Gestão de produção por bateladas para uma fábrica de alimentos"
summary: "Uma fábrica de pequeno porte trocou as planilhas por um sistema único de produção, custo por kg, insumos e acessos, usado no chão de fábrica e no escritório desde ago/2026."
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
visual: "compare"
changesTitle: "O que muda quando a planilha sai de cena"
changes:
  - { before: "O preço do insumo muda e o custo do mês passado muda junto.", after: "O preço fica congelado por dia. O passado não se mexe." }
  - { before: "A sobra de ontem entra na conta duas vezes.", after: "A sobra vira insumo do próximo lote e o custo é transferido." }
  - { before: "Todo mundo abre o mesmo arquivo e vê tudo.", after: "Cada pessoa vê e altera só o que cabe ao seu papel." }
  - { before: "O número da produção só chega depois, no papel.", after: "A equipe registra a batida no celular, na hora." }
metrics:
  - { value: "5", label: "papéis de acesso" }
  - { value: "29", label: "tabelas no banco" }
  - { value: "156", label: "asserções de teste" }
  - { value: "2", label: "ambientes com CI/CD" }
featured: true
date: 2026-11-30
hero: "../../assets/cases/fabril-lotes-mock.png"
heroAlt: "Tela de produção com os lotes da semana, kg produzidos, sobra e reprocesso. Dados fictícios."
cover: "../../assets/cases/fabril-custos-mock.png"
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

## Números do projeto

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
    CI["CI/CD<br/>master / staging"] -.->|"publica"| SPA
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

<figure>

![Tela de insumos e estoque no desktop](../../assets/cases/fabril-estoque-mock.png)

<figcaption>Preço congelado por dia e posição de estoque.</figcaption>
</figure>

<figure>

![Tela de custos do dia no desktop](../../assets/cases/fabril-custos-mock.png)

<figcaption>Custo por kg, sobra aproveitada e mão de obra do dia.</figcaption>
</figure>

<figure class="phone">

![Tela inicial do dia no celular](../../assets/cases/fabril-mobile-mock.png)

<figcaption>O dia de produção em blocos grandes, pensado para o chão de fábrica.</figcaption>
</figure>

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
