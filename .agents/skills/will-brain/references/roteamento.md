# Roteamento: o usuário pediu X, eu uso Y

Antes de usar esta tabela, liste o que a sessão realmente tem (skills listadas, MCPs conectados, agentes, plugins). **Skill do projeto vence skill do kit** quando cobrem o mesmo tema (ex.: no Rota Expressa, `game-simulation-debug` antes de `will-game-quality`). Se o projeto tiver uma seção "Roteamento do projeto" no `AGENTS.md`, ela complementa esta tabela.

| Sinais no pedido | Skills | Ferramentas e agentes | Verificação mínima |
|---|---|---|---|
| Corrigir texto, typo, cor, renomear, pergunta factual | nenhuma (verificação rápida) | contexto principal | checagem pontual |
| Bug, "não funciona", erro, regressão | skill de depuração do projeto; senão `will-verification` no fim | explorer só se não souber onde procurar | reproduzir antes, teste que falha e passa |
| Feature de sistema, tela, API, formulário | `will-system-quality` | Context7 para API de biblioteca; Playwright para fluxo na tela | testes dos critérios + tela renderizada |
| SaaS, backend, login, permissões, tenant, banco, migration, pagamento, assinatura, LGPD, CPF, webhook, deploy, API paga | `will-saas-production` (+ `will-system-quality`) | `saas_audit.py`; Context7 | casos de falha (outro tenant, sem auth, duplicado, concorrente) + auditoria |
| Privacidade, LGPD, cookies, tracking, política/termos, reembolso, publicidade, copyright, acessibilidade ou revisão de lançamento | `will-compliance-engineering` + skills do domínio | fontes oficiais, testes de runtime, gate de metadados | controles aplicáveis, evidência, riscos e revisão humana quando necessária |
| Jogo: mecânica, personagem, NPC, física, câmera, HUD, fase | skills do projeto primeiro; `will-game-engineering` + `will-game-quality` para trabalho substantivo | navegador/jogo real | jogar o caminho alterado, captura |
| Asset, modelo 3D, textura, sprite, iluminação, visual de jogo, chuva, neblina, shader, pós-processamento | skill visual do projeto; `will-game-engineering` (visual-pipeline) + `will-art-pipeline` quando houver asset | Blender MCP ou Python local, glTF Validator, runtime | etapas afetadas, renders e captura no jogo |
| Desempenho, lentidão, FPS, memória, bundle | profiler do projeto; `will-game-engineering` para desempenho de jogo substantivo | medição antes/depois nas mesmas condições | baseline e comparação |
| Arquitetura, trocar motor/framework, migração | `will-council` (profundo) + skill do domínio | prova de conceito; revisores independentes só se ajudarem | critérios definidos antes; nada migra sem autorização |
| Lista de vários pedidos, "organize", "planeje" | orquestrador/planner do projeto; senão `will-council` | agente planner (somente leitura) | plano com fatias, ordem, modelo/esforço por sessão |
| Revisar PR, diff, "está bom?" | `will-verification` + skill do domínio | `will-reviewer` se o diff for grande ou de risco | só achados verificados |
| Documentação isolada | nenhuma | contexto principal | links e consistência |
| Pedido ambíguo ou curto demais | `will-council` (intérprete) | nenhum | uma pergunta com padrão recomendado |

## Combinações frequentes
- "Crie o endpoint de clientes": `will-saas-production` + `will-system-quality` → critérios (dono, 401/403/404, paginação) → implementar → testes negativos → `saas_audit.py`.
- "Melhore a bicicleta": intérprete define critério (visual? física? animação?) → skill visual/jogo do projeto + `will-art-pipeline` → Blender MCP → render e captura no jogo.
- "Migre a engine": `will-council` profundo → fatia jogável comparativa → decisão do usuário. Nunca migrar direto.

## O que não fazer
- Carregar skill só porque uma palavra apareceu ("visual" num ajuste de margem não pede pipeline de arte).
- Abrir agente para ler dois arquivos.
- Rodar a suíte completa a cada edição.

## UI/UX and component engineering
Own-product UI requests route to will-ui-ux-engineering. Detect framework, installed Will Labs version and profile; query public catalog before implementation; prefer composition/extension. Generic presentation defects belong in Will Labs, tokens in their canonical source, domain compositions in the product, governance in AI Studio. External tools are optional references, not UI provisioners. Run the AST architecture check and relevant evidence gates.

Para jogos, `will-game-engineering` é coordenador de domínio, não substitui skills locais. Em cenas novas significativas use as oito etapas; em correções localizadas use somente as afetadas. Sem ferramentas, registre fallback ou bloqueio. Não acione para UI web comum.

## Capability routing
For substantive frontend/backend/DevOps/security/design/game tasks, use `will-capability-router` after project inspection when useful. Its workflow map routes by intent and stack, chooses one provider per capability, uses observed versions and permissions, and never runs tools. For example Godot and Unreal are mutually exclusive for a single engine; UI review does not trigger load tests. Use the existing project commands first.

| Substantial UI motion, cinematic hero/login, animated technical illustration, code film | `will-motion-design` + relevant UI/art skills | native CSS/WAAPI or approved renderer/CLI | storyboard, actual playback, fallback, performance |
| SEO, indexing or AI search visibility of public pages | `will-seo-engineering` | official search docs, browser/crawl evidence | public/private boundaries, factual claims |

Use specific intents app-design, anti-slop, design-standards, cinematic-hero, sound-effects, seo, ai-seo and code-search in Capability Router; broad first, specific last. See expanded-routing.md for role aliases and contextual alternatives.
