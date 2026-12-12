# Contexto técnico para agentes

Will Labs é um design system e uma aplicação para documentar e reutilizar componentes entre o guia, Labs e futuros fluxos. O catálogo React é a aplicação pública, conforme a `docs/adr/ADR-001-modulos-nativos.md`.

- `packages/tokens`: tokens semânticos e temas; `packages/ui`: componentes DOM e CSS compartilhado.
- `packages/ui-react`: componentes React v1; `apps/site`: catálogo, Lab e demonstração de Fluxos em React.
- `apps/site/src` divide inicialização e navegação em `app`, demonstrações por assunto em `features`, páginas editoriais em `pages` e estilos globais em `styles`. O catálogo abre em `/`.
- npm workspaces, TypeScript, React 19 e Vite. `packages/ui-react` tem React como peer dependency.
- A ADR-004 registra a escolha de design system próprio. O pacote React ainda usa CSS publicado por `packages/ui`.

Para regras operacionais, veja `AGENTS.md`; para estado atual, `docs/plano/status-da-migracao.md`. A fonte detalhada permanece em `README.md`, ADRs e `evidence/VIEW-AUDIT.md`.

Skills do projeto (`efficient-execution`, `focused-debugging`, `frontend-quality`, `react-migration`, `visual-audit`) e do [Will Labs AI Studio](https://github.com/Will-Ifes/will-labs-ai-studio) ficam em `.agents/skills` (Codex) e `.claude/skills` (Claude Code), com o mesmo conteúdo. As skills do projeto prevalecem sobre as genéricas.

Trabalho de produto (API, banco, login, dados pessoais, deploy) aciona `will-saas-production`, que aplica por padrão autorização no servidor, integridade no banco, contratos HTTP, LGPD e operação. A auditoria `saas_audit.py` roda no workflow `saas-audit.yml` em todo PR e falha com achado alto.
