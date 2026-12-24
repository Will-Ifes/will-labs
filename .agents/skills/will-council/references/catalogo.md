# Catálogo de ferramentas · Will Labs AI Studio

Consulte quando a ferramenta ideal não estiver disponível na sessão. Nada aqui está instalado por padrão: proponha com benefício, custo, licença e telemetria e só instale com autorização. Prefira sempre o que já existe no projeto.

## Já usadas nos projetos (catálogo `mcp/servers.json` do kit)
| Necessidade | Ferramenta | Observação |
|---|---|---|
| Navegar, interagir e capturar web/jogo | Playwright MCP 0.0.83 | pacote fixado no projeto; `--isolated` |
| Documentação atual de bibliotecas | Context7 MCP | remoto, anônimo, limite gratuito |
| Inspecionar/editar cena 3D | Blender MCP (`mcp-for-blender` 2.1.9) | safe mode, localhost, sem telemetria; sempre em cópia |
| Validar/otimizar glTF | glTF-Transform CLI, Khronos glTF Validator | já fixados nos projetos 3D |

## Skills e workflows para avaliar
| Necessidade | Fonte | Quando |
|---|---|---|
| Workflows de engenharia (TDD, debugging, planos) | github.com/obra/superpowers | escolher workflows sem duplicar o conselho |
| Game design: art bible, asset audit, playtest, balanceamento | github.com/Donchitos/Claude-Code-Game-Studios | adaptar ao agente e ao projeto |
| React/Next e UI | github.com/vercel-labs/agent-skills | só em stack React/Next |
| Frontend design, testes de webapp | github.com/anthropics/skills | UI web |
| Segurança | github.com/trailofbits/skills | auth, pagamentos, dados sensíveis |

## Referências de produção SaaS (consultar, não instalar)
| Tema | Fonte |
|---|---|
| Segurança | OWASP Cheat Sheet Series (cheatsheetseries.owasp.org), OWASP API Security Top 10 |
| Erros de API | RFC 9457 Problem Details; MDN HTTP Status |
| Banco | Documentação do PostgreSQL: backup, isolamento de transações |
| Observabilidade | OpenTelemetry; livros de SRE do Google |
| Segredos no frontend | Documentação de variáveis de ambiente do Next.js/Vite |
| LGPD | ANPD (gov.br/anpd) |
| Pagamentos | Stripe: webhooks e requisições idempotentes |
| Auditoria rápida | `will-saas-production/scripts/saas_audit.py` (incluído no kit) |

## Geração local de assets
| Necessidade | Ferramenta | Cuidado |
|---|---|---|
| Concept art / imagens | ComfyUI (local) | verificar licença dos pesos |
| Imagem para 3D | TripoSR (MIT); TripoSG como alternativa | testar VRAM; refinar no Blender |
| Assets prontos | Kenney, Quaternius, Poly Haven (CC0) | registrar origem e licença |

## Motores de jogo para provas de conceito
Godot 4, Unity (URP/HDRP), Unreal 5 e Three.js/WebGPU. Comparar só com uma fatia jogável equivalente, critérios definidos antes e medição em aparelho real.

## Regras de escolha
1. Ferramenta do projeto > do usuário > do plugin > nova.
2. Gratuita/local > remota gratuita > paga (paga só com autorização de gasto).
3. Versão fixada, licença conhecida, telemetria desligada quando possível.
4. Uma integração nova por vez, testada isoladamente.

## Structured capability catalog (0.7.0)
See `skills/will-capability-router/references/catalog.json` and `workflows.json` for source URLs, purpose, stack and adoption state. `route.py` proposes relevant capabilities only. Catalog inclusion is not installation or approval. Reference workflows include Hallmark, Ponytail, Impeccable, Matt Pocock, Cloudflare Security Audit, Game Studios; optional candidates include engine editor bridges, AI media, browser profiling and CI/security tools.

See `skills/will-capability-router/references/expanded-routing.md` for design, search, SEO, sound and animation references and twelve internal role aliases. `will-motion-design` and `will-seo-engineering` provide portable methods.
