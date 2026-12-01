# ADR-014 — Publicação dos pacotes no npm público

Status: aceito em 01/12/2026.
Labs relacionados: 03-frontend, 10-documentation

## Contexto

`@will-labs/tokens`, `@will-labs/ui` e `@will-labs/ui-react` eram workspaces locais na versão 1.0.0, usados só pelo catálogo deste repositório ([ADR-004](ADR-004-design-system.md)). O design system passa a ser um projeto de código aberto, instalável por qualquer pessoa. O primeiro consumidor externo é o Wert Flow, da Wert Solutions Technology, que decidiu instalar os pacotes em vez de copiar o código.

## Opções consideradas

1. **npm público:**
   - instalação sem autenticação, que é o padrão do ecossistema;
   - provenance assinado pelo GitHub Actions;
   - exige uma organização `@will-labs` no npm.
2. **GitHub Packages:**
   - integrado ao repositório;
   - exige token até para instalar pacote público, o que contraria a intenção de abertura;
   - o escopo precisa ser o nome do dono (`@will-ifes`), o que obrigaria a renomear os pacotes.
3. **Sem publicação (dependência Git ou cópia):**
   - nenhum custo de publicação;
   - o consumidor precisa compilar na instalação, e a versão vira um commit em vez de semver;
   - a cópia diverge com o tempo.

## Decisão

Publicar os três pacotes no **npm público**, com acesso `public` e licença MIT.

- **Publicação:** após o CI da `main` concluir com sucesso, o workflow `.github/workflows/release.yml` detecta uma nova versão, cria a tag `vX.Y.Z` e publica com **trusted publishing** (OIDC) e **provenance**, sem token de longa duração. O disparo por tag continua disponível para recuperação.
- **Versão:** os três pacotes compartilham a mesma versão, e as dependências internas usam a versão exata.
- **Verificação:** `npm run pack:check` (no CI e na release) confere licença, acesso, versão, exports e o conteúdo do pacote.
- **Primeira publicação:** é manual, porque o trusted publishing só pode ser configurado em um pacote que já existe. O passo a passo está no [runbook](../runbooks/publicacao-npm.md).

## Consequências

- **API pública:**
  - Exports, props e CSS passam a ter consumidores externos, e uma quebra exige versão MAJOR.
  - Correções pedidas pelo Wert Flow entram aqui e voltam como nova versão, sem fork.
- **Responsabilidades novas:** manter a organização no npm com 2FA, o changelog por versão e a configuração de trusted publishing de cada pacote.
- **Escopo do que é aberto:** os apps e `@will-labs/contracts` continuam privados. Nada específico de produto de terceiros entra no design system.
- **Revisão:** conferir a primeira publicação automática após o merge e o provenance na página de cada pacote.
