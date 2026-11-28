# Economia de tokens e saúde da sessão

## Leitura
- Busque antes de abrir: Grep/Glob (ou `rg`) pelo símbolo, depois leia só o trecho (offset/limit). Documento grande: só a seção pertinente.
- Não leia gerados nem dependências: `node_modules`, `dist`, `build`, `coverage`, lockfiles, `vendor`, `.worktrees`, imagens e binários.
- Leia cada arquivo uma vez por sessão; depois de editar, não releia para "confirmar" (a ferramenta já falha se a edição não aplicar).
- Comece pelos arquivos de instrução do projeto (`AGENTS.md`/`CLAUDE.md`) e pelo mapa que eles indicam; não faça auditoria ampla para mudança localizada.

## Cache de prompt
- O prefixo estável (instruções, skills, ferramentas) é reaproveitado entre turnos. Não edite `CLAUDE.md`, `AGENTS.md` ou skills no meio de uma sessão de trabalho sem necessidade: invalida o cache dali em diante.
- Não troque de modelo no meio da sessão para economizar; o cache é por modelo. Escolha o modelo certo ao abrir a sessão ou o agente.
- Perguntas de acompanhamento sobre a mesma tarefa: na mesma sessão e logo (o cache expira após minutos de inatividade). Tarefa nova e não relacionada: sessão nova.
- Chame ferramentas independentes em paralelo no mesmo turno; menos turnos = menos reprocessamento.

## Agentes
- Padrão: nenhum. Um agente novo começa sem cache e precisa reler contexto; delegue só quando isso for menor que trazer o material para a sessão principal (varreduras amplas, revisão independente de diff grande, fatias paralelas reais).
- Nunca dois agentes nos mesmos arquivos. Paralelismo só com fatias independentes, cada uma em branch/worktree própria.
- Prompt do agente autocontido e curto: objetivo, arquivos/pastas de partida, o que já se sabe, o que não fazer, **contrato de saída** (ver `prompts.md`).
- Resultado do agente é resumo; não peça conteúdo de arquivo de volta, peça `arquivo:linha` e conclusão.
- Agentes do kit (Claude Code, em `.claude/agents/`): `will-explorer` (haiku, low, somente leitura), `will-reviewer` (sonnet, medium, somente leitura), `will-planner` (opus, high, somente leitura). No Codex, use os mesmos papéis com os prompts de `prompts.md`.

## Modelo e esforço
| Trabalho | Claude Code | Codex |
|---|---|---|
| Busca, listagem, leitura mecânica, resumo de logs | haiku · low | modelo econômico · raciocínio baixo |
| Implementação comum, bug localizado, documentação | sonnet · medium (ou padrão da sessão) | modelo principal · médio |
| Arquitetura, simulação, concorrência, segurança, dinheiro, migração, bug difícil | opus · high | modelo principal · alto |
| Investigação excepcional que travou em high | opus · xhigh/max, avisando o custo | modelo principal · máximo, avisando |
Ao recomendar uma nova sessão, diga o modelo e o esforço. A skill não troca o modelo da sessão atual; o usuário escolhe no seletor ou com `/model` e `/effort`.

## Saída
- Resposta do tamanho da tarefa: o que mudou, evidência, limites, próximo passo. Sem repetir o pedido, sem colar arquivos, sem listar tudo que foi lido.
- Logs longos: filtre (`tail`, `grep`) antes de trazer para o contexto.
- Relatório extenso só quando pedido.

## Sessão
- Uma sessão por tarefa ou PR. Tarefa concluída e próximo pedido sem relação: recomende sessão nova.
- Compactação automática a 55% do contexto no Claude Code (`CLAUDE_AUTOCOMPACT_PCT_OVERRIDE=55`, instalado pelo kit). No Codex, configure a compactação automática da instalação para um limite equivalente se ela oferecer essa opção (a chave exata depende da versão; confira na documentação do Codex).
- O hook `will_context_guard.py` avisa a partir de 55% e recomenda encerrar a partir de 70% ou depois de muitas trocas. Ao receber o aviso, ou após duas compactações, encerre: escreva um checkpoint curto (no arquivo de progresso do projeto, se houver) e entregue ao usuário um prompt de continuação pronto, com modelo e esforço recomendados.
- Prompt de continuação: objetivo, estado atual (branch, commits, o que passou e o que falta), arquivos-chave, decisões tomadas, próximo passo, verificações pendentes.
