---
title: "Um quadro para dar trabalho a vários agentes de IA ao mesmo tempo"
summary: "Cada pedido vira um cartão. Você aperta Iniciar, o agente trabalha no seu computador, e o time vê o que está rodando, o que terminou e o que espera uma resposta."
role: "Desenvolvedor na equipe do produto: app desktop, integração de IA, memória dos agentes e interface"
period: "set–dez/2026"
status: "em beta"
stack: ["TypeScript", "Node.js", "Electron", "PostgreSQL", "SQLite", "MCP", "SSE", "Git worktrees"]
visual: "board"
changesTitle: "Sem o quadro e com o quadro"
changes:
  - { before: "Três terminais abertos, e só você sabe o que cada um está fazendo.", after: "O time inteiro vê cada agente no mesmo quadro, ao vivo." }
  - { before: "Dois agentes mexem no mesmo arquivo e um apaga o trabalho do outro.", after: "Cada agente trabalha na própria cópia do projeto." }
  - { before: "O agente parou para perguntar algo e ninguém viu.", after: "O cartão avisa que precisa de você." }
  - { before: "O terminal fechou e a conversa se perdeu.", after: "O histórico fica no cartão, e dá para continuar de onde parou." }
metrics:
  - { value: "4", label: "ferramentas de IA integradas" }
  - { value: "3", label: "sistemas: Windows, macOS e Linux" }
  - { value: "208", label: "suítes de teste no projeto" }
featured: true
date: 2026-12-24
cover: "../../assets/cases/agentes-quadro.png"
---

## Para quem é

Para equipes pequenas que já usam agentes de IA para programar, como Claude Code e
Codex. Esses agentes leem o projeto, alteram arquivos e rodam comandos sozinhos. Com um
só, o terminal resolve. Com vários, de várias pessoas, falta um lugar que mostre o todo.

O agente usa a assinatura de IA que a pessoa já tem. O código fica no computador dela, e
o que o time compartilha é o quadro.

> **Autoria e privacidade:** este é um trabalho de equipe, e o software pertence à
> empresa titular. O nome do produto, as telas e o código não aparecem aqui.

## O que eu fiz

- **App desktop:** instalação no Windows e no macOS, primeira abertura guiada,
  notificações quando o agente termina e atualização com assinatura verificada.
- **Integração de IA:** novas ferramentas ligadas ao mesmo quadro, com permissões e
  mensagens de erro no mesmo padrão.
- **Memória dos agentes:** o que foi decidido num projeto continua valendo nas próximas
  conversas, com limite de tamanho e Desfazer.
- **Interface:** uma visão mais simples do quadro, para quem não quer lidar com a tabela
  completa, e o acesso pelo navegador.

## Como funciona por dentro

O servidor central guarda o quadro e confere quem pode fazer o quê. A execução, as
credenciais e as conversas ficam, por padrão, na máquina de cada pessoa.

```mermaid
flowchart TD
    P["Pessoa"] --> UI["App desktop"]
    UI -->|"Iniciar"| R["Executor local"]
    R -->|"cria"| W["Cópia do projeto<br/>só deste agente"]
    R -->|"inicia"| E["Agente de IA<br/>da própria pessoa"]
    E -->|"lê e altera"| W
    E <-->|"contexto da tarefa"| IA["Provedor de IA"]
    R -->|"conversas"| L[("SQLite local")]
    R <-->|"HTTPS e SSE"| S["Servidor central"]
    S --> DB[("PostgreSQL")]
    S -->|"avisa mudanças"| T["Computadores<br/>da equipe"]
```

## Decisões técnicas da equipe

**Uma cópia do projeto por agente.** Cada um recebe um worktree e um branch do Git. O
conflito não some: ele vai para o merge, onde dá para enxergar. O custo é mais espaço em
disco.

**Execução local, coordenação central.** Dá para colaborar sem hospedar o código de
ninguém. Em troca, o agente depende do computador ligado. Local também não quer dizer
offline: o provedor de IA recebe o contexto da tarefa.

**As mesmas regras para a pessoa e para o agente.** Cada operação é definida uma vez, com
a lista de quem pode usá-la. O agente não consegue aprovar o próprio pedido.

**Contexto atualizado na retomada.** Retomar uma conversa não garante que o agente veja as
instruções novas. O sistema compara o que mudou e envia só a diferença.

**Nenhum processo esquecido.** Um processo que sobrou de uma execução abriu milhões de
handles e impediu o Windows de iniciar programas. Encerrar só o processo principal não
bastava: agora a árvore inteira é encerrada, e os que escapam são vigiados.

## Limitações do beta

- **Acesso amplo:** no modo padrão não há sandbox. O agente tem as permissões do usuário,
  e um erro pode atingir arquivos fora do projeto. Há um modo mais restrito, opcional;
- **Gasto:** não há limite automático. É preciso acompanhar e parar o agente;
- **Dependência de terceiros:** se uma ferramenta de IA muda o formato da saída, a
  integração precisa acompanhar;
- **Testes de interface:** ainda não há teste automatizado de ponta a ponta.
