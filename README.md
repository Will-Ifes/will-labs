<p align="center">
  <img src="./.github/readme-cover.svg" alt="Will Labs: Interfaces reais. Decisões visíveis." width="100%" />
</p>

<div align="center">

# Will Labs

**Design system em React e TypeScript, base de um laboratório público de engenharia.**

[![CI](https://github.com/Will-Ifes/will-labs/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Will-Ifes/will-labs/actions/workflows/ci.yml) [![Deploy](https://github.com/Will-Ifes/will-labs/actions/workflows/pages.yml/badge.svg?branch=main)](https://github.com/Will-Ifes/will-labs/actions/workflows/pages.yml)

[**Ver catálogo**](https://will-ifes.github.io/will-labs/) &nbsp;·&nbsp; [Componentes](packages/ui-react) &nbsp;·&nbsp; [Padrões](docs/padroes/README.md) &nbsp;·&nbsp; [Roadmap](docs/plano/roadmap.md) &nbsp;·&nbsp; [Decisões](docs/adr)

</div>

<a href="https://github.com/Will-Ifes/will-labs/actions/workflows/ci.yml">
  <img src="./assets/readme/ci-pipeline.svg" alt="Etapas do CI. Qualidade: npm ci, Prettier, oxlint, build, TypeScript, commitlint. Navegador: Chromium em 1440 e 390 px, oito temas, axe, capturas. Outros motores: Firefox e WebKit." width="100%">
</a>
<p align="center"><sub>Etapas configuradas no CI. O resultado real de cada execução é o badge acima.</sub></p>

## Explore o diferencial

**[Estudo de caso: do guia visual ao componente React](https://will-ifes.github.io/will-labs/#estudo-de-caso)** · [Versão com referências no repositório](docs/case-study.md)

| Ponto de entrada                                 | O que observar                                                      |
| ------------------------------------------------ | ------------------------------------------------------------------- |
| [Do contrato ao componente](packages/ui-react)   | O pacote React permite seguir a implementação além da demonstração. |
| [Evidência de navegador](evidence/VIEW-AUDIT.md) | A auditoria registra verificações e limites da avaliação por view.  |

## Em números

|        40         |           8            |           61            |               0               |
| :---------------: | :--------------------: | :---------------------: | :---------------------------: |
| componentes React | temas (claro e escuro) | views auditadas com axe | violações detectadas pelo axe |

<sub>Medido em 13/10/2026. Fontes: exports de `@will-labs/ui-react`, `themes.json` e [`evidence/VIEW-AUDIT.md`](evidence/VIEW-AUDIT.md).</sub>

A avaliação automática cobre os cenários registrados e não substitui testes manuais com tecnologias assistivas.

## O que o CI verifica

|     | Etapa                                                                    | Reprova quando                                                          |
| :-: | ------------------------------------------------------------------------ | ----------------------------------------------------------------------- |
|  ✓  | **Formato** (Prettier)                                                   | um arquivo sai do padrão                                                |
|  ✓  | **Lint** (oxlint)                                                        | qualquer erro ou aviso das regras dos [padrões](docs/padroes/README.md) |
|  ✓  | **Tipos** (TypeScript estrito, [tsconfig.base.json](tsconfig.base.json)) | há erro de tipo                                                         |
|  ✓  | **Commits** (commitlint)                                                 | a mensagem foge de `tipo(escopo): resumo`                               |
|  ✓  | **Interação** (Playwright)                                               | teclado, foco ou estado falha em 1440 ou 390 px, nos 8 temas            |
|  ✓  | **Acessibilidade** (axe)                                                 | axe identifica uma violação nos cenários auditados                      |
|  ✓  | **Firefox e WebKit** (smoke test)                                        | Dropdown, Select ou carregamento falham nesses motores                  |

## O que ainda não é medido

|     | Lacuna                            | Situação                                                                           |
| :-: | --------------------------------- | ---------------------------------------------------------------------------------- |
|  ·  | Testes unitários e cobertura      | Previsto na Sprint 5                                                               |
|  ·  | Comparação visual automática      | Capturas geradas, sem comparação                                                   |
|  ·  | Leitor de tela                    | [Roteiro manual](docs/plano/roteiro-leitor-de-tela.md) pronto, ainda não executado |
|  ·  | Firefox e WebKit                  | Só smoke test (Dropdown, Select, carregamento); a suíte completa roda em Chromium  |
|  ·  | Desempenho (Web Vitals)           | Previsto na Sprint 12                                                              |
|  ·  | Limite de bundle e de tempo de CI | Registrados, sem limite: 113 kB gzip, ~6 min                                       |

## Onde o projeto está

| Sprint              |      | Entrega                                                                            |
| ------------------- | :--: | ---------------------------------------------------------------------------------- |
| 0 · Fundação        | ●●●● | Repositório, licença MIT, ADRs, lint, commits e hooks locais                       |
| 1 · Design system   | ●●●○ | Tokens, componentes e catálogo público. Falta executar o roteiro de leitor de tela |
| 2 · WilFlowLab v0.1 | ○○○○ | API, banco e telas do produto                                                      |
| 3 · Lançamento      | ○○○○ | Trilha e Labs 01 e 02                                                              |

<sub>Plano completo: 17 sprints e 16 Labs. "Fluxos" no catálogo é uma demonstração sem backend.</sub>

## Configurar o repositório do zero

Use **Node.js 22.12 ou superior**, npm e Git. Os comandos abaixo partem da raiz do repositório (a pasta que contém `package.json` e `package-lock.json`). Não é necessário instalar dependências globais, Docker ou um servidor PostgreSQL: a API usa PGlite localmente.

1. **Clone e entre no projeto.**

   ```sh
   git clone https://github.com/Will-Ifes/will-labs.git
   cd will-labs
   node --version
   npm --version
   ```

2. **Instale as dependências do lockfile e compile o catálogo.**

   ```sh
   npm ci
   npm run build
   ```

3. **Abra o catálogo em um primeiro terminal.**

   ```sh
   npm start
   ```

   Acesse [localhost:4174/react/](http://localhost:4174/react/) (React) ou [localhost:4174/design-system](http://localhost:4174/design-system) (guia original). Use HTTP; abrir `index.html` pelo sistema de arquivos não carrega os módulos. `Ctrl+C` encerra o servidor. Se a porta 4174 estiver ocupada (`EADDRINUSE`), use `PORT=4180 npm start` e abra a mesma rota na porta 4180.

### Rodar também o WilFlowLab (API e app web)

O catálogo acima funciona sem API. Para trabalhar no produto, continue **depois de `npm ci`**, na mesma raiz:

1. Crie o banco local e carregue os dados de demonstração (uma vez na primeira configuração; rode `npm run db:migrate` após receber novas migrations):

   ```sh
   npm run db:migrate
   npm run seed
   ```

2. Abra a API em um terminal e deixe-a rodando:

   ```sh
   npm run dev:api
   ```

3. Abra outro terminal na raiz e inicie o app web:

   ```sh
   npm run dev:web
   ```

4. Acesse [localhost:5173](http://localhost:5173). O Vite encaminha as chamadas `/v1` para a API em `127.0.0.1:8787`; ambas precisam estar rodando. O banco fica em `apps/api/.data/pglite` e é ignorado pelo Git.

**`.env`:** não é obrigatório. Os padrões da API são `PORT=8787` e `PGLITE_DATA_DIR=.data/pglite`; o exemplo está em [`apps/api/.env.example`](apps/api/.env.example). O comando `npm run dev:api` **não carrega `.env` automaticamente**. Para usar valores diferentes, forneça-os no comando, por exemplo `PORT=8788 npm run dev:api`. Se mudar a porta da API, atualize também `API_ORIGIN` em `apps/web/vite.config.ts`, pois o proxy usa 8787. Não coloque segredos no Git.

### Validar localmente

Para checagens sem navegador, na raiz:

```sh
npm run format:check
npm run lint
npm run build
npm run pack:check
npm run typecheck
npm run test:unit
```

Para a suíte de navegador, instale o Chromium do Playwright e execute `npm run verify`. Esse comando reconstrói o catálogo, sobe um servidor isolado na porta 4185 e roda os testes; não precisa de `npm start` em outro terminal:

```sh
npx playwright install chromium
npm run verify
```

Em Linux, o Playwright pode precisar de bibliotecas do sistema (`npx playwright install --with-deps chromium`). O Playwright 1.58.2 não instala Chromium em Ubuntu 26.04; use Ubuntu 24.04 como no CI ou indique um Chrome instalado: `CHROME_PATH=/caminho/do/google-chrome npm run verify`. Para testes individuais como `npm test` e `npm run test:audit`, mantenha `npm start` rodando. Se usar outra porta, ajuste `BASE_URL` e `REACT_BASE_URL` nos testes individuais.

### Nova versão e publicação

Uma **release** é uma versão identificada dos pacotes npm. O guia original tem numeração histórica própria; os três pacotes (`tokens`, `ui` e `ui-react`) usam a mesma versão. Para testar uma versão localmente, atualize os manifests e o lockfile, execute as checagens acima e `npm run pack:check`, que confere o conteúdo distribuído. O [runbook de publicação](docs/runbooks/publicacao-npm.md) detalha a atualização e a primeira publicação.

Após o merge de um PR com nova versão na `main`, o CI precisa passar. O workflow [`release.yml`](.github/workflows/release.yml) então cria a tag `vX.Y.Z` e publica os pacotes ainda ausentes no npm, na ordem das dependências, por trusted publishing. Merges só de documentação, sem mudança de versão, não publicam pacotes. O catálogo público é hospedado separadamente pelo GitHub Pages.

<details>
<summary><strong>Estrutura do repositório</strong></summary>

<br>

| Caminho             | Conteúdo                                           |
| ------------------- | -------------------------------------------------- |
| `packages/tokens`   | Fonte única dos 8 temas                            |
| `packages/ui-react` | Componentes React                                  |
| `packages/ui`       | CSS compartilhado com o guia original, em migração |
| `apps/site`         | Catálogo publicado no Pages                        |
| `apps/docs`         | Guia original, preservado como referência          |
| `docs/padroes`      | Padrões de engenharia                              |
| `docs/adr`          | Decisões de arquitetura                            |
| `tests`, `evidence` | Testes de navegador e evidências                   |

</details>

<details>
<summary><strong>Usar em outra aplicação React</strong></summary>

<br>

```bash
npm install @will-labs/ui-react react react-dom
```

```tsx
import "@will-labs/tokens/semantic.css";
import "@will-labs/ui/styles.css";
import "@will-labs/ui-react/styles.css";
import { Button, TextField } from "@will-labs/ui-react";
```

Os pacotes são código aberto (MIT) e publicados no npm público a partir da tag `vX.Y.Z` ([ADR-014](docs/adr/ADR-014-publicacao-npm.md)). Antes da primeira publicação, siga o [runbook](docs/runbooks/publicacao-npm.md).

</details>

<br>

<div align="center">

**Will Oliveira** · [LinkedIn](https://www.linkedin.com/in/wildemberg-de-jesus-oliveira/) · [GitHub](https://github.com/Will-Ifes)

<sub>Contribuições seguem os [padrões](docs/padroes/README.md) e o [CONTRIBUTING](CONTRIBUTING.md).</sub>

</div>
