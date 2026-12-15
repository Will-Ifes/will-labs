# Padrões de engenharia do Will Labs

Estes documentos definem **como** o Will Labs é construído: frontend, backend, banco, testes, CI/CD, operação, Labs e documentação. Valem para pessoas e agentes, e para todos os 16 Labs e o WilFlowLab.

Eles complementam três fontes que continuam valendo:

- [Especificação do design system](../design-system/especificacao.md): o **comportamento** de cada view.
- [Voz do conteúdo](../design-system/voz-e-conteudo.md): como os **textos** falam.
- [ADRs](../adr): as **decisões** registradas. Se uma regra daqui conflitar com uma ADR, a ADR vence e este guia é corrigido.

## Como ler

Cada regra tem um nível:

| Nível           | Significado                                                                                           |
| --------------- | ----------------------------------------------------------------------------------------------------- |
| **Obrigatório** | Revisão bloqueia o PR. Exceção só com justificativa escrita no PR.                                    |
| **Recomendado** | Padrão esperado. Desvio aceito quando o PR explica o motivo.                                          |
| **Alvo**        | Para onde o código existente vai migrar. Código novo já segue; código antigo migra quando for tocado. |

Os exemplos usam código real do repositório. "Antes" é o que existe hoje; "Depois" é o padrão.

## Documentos

| #   | Documento                                                      | Responde                                                                                                |
| --- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| 1   | [Arquitetura e camadas](01-arquitetura.md)                     | Quais camadas existem, quem pode importar quem, onde mora cada responsabilidade                         |
| 2   | [Estrutura de arquivos](02-estrutura-de-arquivos.md)           | Árvore de pastas, um arquivo por componente, barrels, ordem de imports, tamanho de arquivo              |
| 3   | [Nomenclatura](03-nomenclatura.md)                             | Nomes de componentes, hooks, funções, handlers, booleanos, constantes, types, arquivos, classes CSS     |
| 4   | [TypeScript](04-typescript.md)                                 | `type` × `interface`, props, uniões, DTOs, `readonly`, narrowing, o que é proibido                      |
| 5   | [Componentes](05-componentes.md)                               | Tipos de componente, API de props, composição, estado, anatomia do arquivo, quando dividir              |
| 6   | [Funções e código limpo](06-funcoes-e-codigo-limpo.md)         | Tamanho, parâmetros, pureza, retorno antecipado, erros, comentários, números mágicos                    |
| 7   | [Dados: DTO, modelo e view model](07-dados-dto-e-estado.md)    | Fluxo API → DTO → modelo → view model, serviços, hooks de dados, estado assíncrono                      |
| 8   | [Estilos e tokens](08-estilos-e-tokens.md)                     | Arquitetura CSS, prefixos, escala, especificidade, temas                                                |
| 9   | [Testes e validação](09-testes.md)                             | O que testar em cada camada, nomes, estrutura, comandos                                                 |
| 10  | [Git, revisão e segurança](10-git-revisao-e-seguranca.md)      | Commits, branches, PR, checklist de revisão, dependências, segredos                                     |
| 11  | [Backend e API](11-backend-e-api.md)                           | Camadas do backend, contrato HTTP, status, erros (Problem Details), validação, autorização, resiliência |
| 12  | [Banco de dados](12-banco-de-dados.md)                         | Nomes de tabelas e constraints, tipos, integridade, migrations, consultas                               |
| 13  | [DevOps, CI/CD e ambientes](13-devops-ci-e-ambientes.md)       | Ambientes, estágios do pipeline, deploy e rollback, Docker, servidor, segredos, custo                   |
| 14  | [Observabilidade e operação](14-observabilidade-e-operacao.md) | Logs estruturados, traceId, métricas, health checks, alertas, runbooks, post-mortems                    |
| 15  | [Labs](15-labs.md)                                             | Identificação, pastas, metadados, padrão de conteúdo, demonstrações, definição de pronto                |
| 16  | [Documentação e ADR](16-documentacao-e-adr.md)                 | Onde fica cada documento, modelo de ADR, ADRs previstas, README de pacote, changelog                    |

## Princípios que guiam todas as regras

1. **Problema antes de código.** Toda mudança responde a um problema observado. Isso vem do plano do projeto: nada entra sem problema.
2. **Dependência aponta para dentro.** As camadas de baixo (tokens, primitivas, domínio) não conhecem as de cima (features, páginas, dados de demonstração).
3. **Um conceito, uma implementação.** Se dois lugares resolvem o mesmo problema, um deles vira bug. Reutilize antes de criar.
4. **A menor mudança que resolve.** Um defeito de CSS não justifica reescrever o componente.
5. **Nada de sucesso simulado.** Não declare pronto o que não foi verificado.
6. **O catálogo React é a referência visual.** Compare a mesma view, tema e viewport quando alterar a interface.

## Estado atual e migração

O código atual ainda não segue todo o padrão. Os desvios conhecidos estão listados em [01-arquitetura.md § Dívida conhecida](01-arquitetura.md#dívida-conhecida). A regra de migração é **escoteiro, não mutirão**: ao tocar um arquivo para outra tarefa, ajuste o trecho tocado, e faça a reorganização maior (mover arquivos, dividir `index.tsx`) em commits próprios, sem misturar com mudança de comportamento.

## Regras para alterações compartilhadas

- Organize por domínio. Use interfaces/ para contratos estruturais, types/ para uniões e aliases, constants/ para configurações globais, tokens/ para decisões visuais, shared/ para funções puras reutilizadas e tests/ ou a suíte adjacente para testes. Preserve os pacotes de contratos e tokens existentes. Só extraia o que tem consumidores reais.
- Componha primitivas, campos e componentes maiores usando as props públicas da base. Corrija a origem comum, documente o contrato e valide os consumidores. Mantenha regras da oficina fora do design system.
- Agrupe testes por comportamento em describe. Para um contexto específico, use context ou describe aninhado. Cada it começa por should e descreve o resultado. Preserve o ciclo de vida de subtestes nativos e de fixtures do Playwright.
- Comente apenas decisões indispensáveis, em até três linhas. Revise duplicações, acessibilidade, falhas e comparação visual desktop e mobile antes de aprovar uma mudança de interface.
