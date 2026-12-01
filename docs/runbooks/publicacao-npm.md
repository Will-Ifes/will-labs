# Publicação dos pacotes no npm

Pacotes: `@will-labs/tokens`, `@will-labs/ui` e `@will-labs/ui-react`, sempre na mesma versão. A decisão está na [ADR-014](../adr/ADR-014-publicacao-npm.md).

## Uma única vez: organização e primeira publicação

O trusted publishing só pode ser configurado em um pacote que já existe no npm. Por isso, a versão 1.0.0 é publicada à mão, por um mantenedor.

1. **Conta e organização:**
   - Na conta do npm, ative a 2FA.
   - Crie a organização **`will-labs`**, gratuita para pacotes públicos.
   - Exija 2FA dos membros.
2. **Build e conferência**, na `main` atualizada e com o CI verde:

   ```bash
   npm ci
   npm run build
   npm run pack:check
   ```

3. **Login e publicação,** na ordem das dependências:

   ```bash
   npm login
   npm publish -w @will-labs/tokens --access public
   npm publish -w @will-labs/ui --access public
   npm publish -w @will-labs/ui-react --access public
   ```

   O npm pede o código da 2FA em cada publicação.

4. **Trusted publishing:** em cada um dos três pacotes, abra `Settings → Trusted Publisher` em npmjs.com e cadastre:
   - **Provedor:** GitHub Actions;
   - **Repositório:** `Will-Ifes/will-labs`;
   - **Workflow:** `release.yml`.

   Depois de confirmar uma publicação via OIDC com provenance nos três pacotes, em `Publishing access`, marque a opção que exige 2FA e não permite tokens. A partir daí, só o workflow publica.

5. **Tag da primeira publicação:**

   ```bash
   git tag v1.0.0
   git push origin v1.0.0
   ```

   O workflow roda e pula as versões já publicadas.

## Cada nova versão

1. Escolha a versão pelo semver: MAJOR quebra a API, MINOR adiciona, PATCH corrige.
2. Atualize `version` nos três `package.json` e as dependências internas de `@will-labs/ui-react`. Atualize o `CHANGELOG.md`.
3. Abra um PR com o CI verde e faça o merge na `main`.
4. Aguarde o CI da `main` terminar com sucesso. O workflow **Publicar pacotes no npm** detecta a nova versão, cria a tag `vX.Y.Z` e publica, na ordem, `tokens` → `ui` → `ui-react`. Nenhum login ou confirmação de 2FA é necessário nessa etapa.
5. Confira a execução no Actions, as três versões no npm e o selo de provenance.

O workflow ignora merges sem nova versão e versões já publicadas. Uma tag `vX.Y.Z` ainda pode dispará-lo manualmente para recuperação. Se houver falha transitória, reexecute o workflow; os pacotes já publicados são pulados. Se precisar alterar o código depois de uma publicação parcial, incremente a versão em vez de reutilizar o número já publicado.

## Versão com defeito

- **Não use `npm unpublish`.** Ele é restrito, e quebra quem já instalou a versão.
- Publique uma versão PATCH com a correção.
- Marque a versão ruim como obsoleta:

  ```bash
  npm deprecate @will-labs/ui-react@X.Y.Z "Use X.Y.(Z+1): <motivo>"
  ```

  Repita o comando para cada pacote afetado.
