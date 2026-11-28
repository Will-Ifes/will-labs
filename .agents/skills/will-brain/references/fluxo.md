# Fluxogramas do cérebro

## 1. Do pedido à entrega
```mermaid
flowchart TD
    A[Mensagem do usuário] --> B{Continua a tarefa atual?}
    B -- sim --> C[Reaproveitar contexto e cache: não reler o que já foi lido]
    B -- não --> D{Sessão já pesada ou tarefa anterior concluída?}
    D -- sim --> E[Avisar: recomendar nova sessão + prompt de handoff + modelo/esforço]
    D -- não --> C
    E --> C
    C --> F[Classificar: tamanho, risco, domínios]
    F --> G{Trivial?}
    G -- sim --> H[Executar direto + checagem pontual]
    G -- não --> I[Interpretar e reescrever o pedido internamente<br/>critérios de aceite e casos de falha]
    I --> J[Rotear: skills, MCPs, agentes - roteamento.md]
    J --> K{Estratégico ou profundo?}
    K -- sim --> L[will-council: alternativas, crítico, decisão]
    K -- não --> M[Plano de gasto - economia.md]
    L --> M
    M --> N{Busca ampla ou trabalho isolável?}
    N -- sim --> O[Delegar com contrato de saída e modelo/esforço certos]
    N -- não --> P[Fazer no contexto principal]
    O --> Q[Integrar só o resumo devolvido]
    P --> R[Implementar]
    Q --> R
    R --> S[will-verification: testes dos critérios, auditorias, evidência visual]
    S --> T{Passou?}
    T -- não --> U[Diagnosticar a causa; 2 tentativas sem evidência nova = mudar abordagem ou reportar bloqueio]
    U --> R
    T -- sim --> V[Resposta proporcional: o que mudou, evidência, limites, próximo passo]
    H --> V
```

## 2. Delegar ou não
```mermaid
flowchart TD
    A[Subtarefa] --> B{Precisa ler mais de ~8 arquivos ou varrer pastas<br/>só para achar algo?}
    B -- sim --> C[will-explorer: haiku, low, devolve lista arquivo:linha]
    B -- não --> D{É revisão independente de um diff grande<br/>ou de risco alto?}
    D -- sim --> E[will-reviewer: devolve só achados verificados]
    D -- não --> F{Lista de vários pedidos para planejar?}
    F -- sim --> G[will-planner ou agente de triagem do projeto]
    F -- não --> H{Fatias independentes, sem arquivos em comum,<br/>cada uma grande?}
    H -- sim --> I[Agentes em paralelo, um por fatia, worktree/branch própria]
    H -- não --> J[Fazer no contexto principal: delegar custaria mais]
```
Um agente novo começa sem cache e sem contexto: só compensa quando ele evita trazer muito texto para a sessão principal ou permite paralelismo real.

## 3. Ciclo de vida da sessão
```mermaid
flowchart LR
    A[Nova sessão: 1 tarefa ou 1 PR] --> B[Trabalho]
    B --> C{Contexto >= 55%?}
    C -- sim --> D[Compactação automática<br/>CLAUDE_AUTOCOMPACT_PCT_OVERRIDE=55]
    D --> B
    C -- não --> E{Tarefa concluída e próxima não relacionada?<br/>ou contexto >= 70%, ou 2 compactações}
    E -- sim --> F[Encerrar: checkpoint curto + prompt de handoff<br/>com modelo e esforço recomendados]
    E -- não --> B
```

## 4. Escolha de modelo e esforço
```mermaid
flowchart TD
    A[Trabalho] --> B{Tipo}
    B -- busca, listagem, leitura mecânica --> C[haiku / low]
    B -- implementação comum, bug localizado, docs --> D[sonnet / medium<br/>ou o padrão da sessão]
    B -- arquitetura, simulação, concorrência, segurança,<br/>dinheiro, bug difícil, migração --> E[opus / high]
    B -- investigação excepcional, sem progresso em high --> F[opus / xhigh ou max, avisando o custo]
```
No Codex, use os níveis de raciocínio equivalentes (baixo, médio, alto) e o modelo econômico ou o principal que a instalação oferecer; não invente nomes de modelos.
