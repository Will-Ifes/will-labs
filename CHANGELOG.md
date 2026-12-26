# Changelog

## Não lançado · ui-react 1.1.0-preview.26-readability.70

- O calendário do `DateField` usa a altura inteira da tela quando não cabe acima nem abaixo do campo, e rola por dentro se ainda faltar espaço. Antes, as últimas semanas saíam do painel e cobriam o formulário em telas baixas.
- `DateField` ocupa a largura da coluna, como os outros campos. Antes, parava em 420 px.
- `Select` e `Multiselect` desabilitados mantêm a largura do campo. Antes, encolhiam até o texto e saltavam quando a lista terminava de carregar.
- `FloatingLayer` aceita `coversAnchor` para esse comportamento.
- Itens de menu, dias do calendário e a lista de meses e anos usam a fonte do tema. Antes, saíam na fonte padrão do navegador.
- A seta de um mês fora do limite fica apagada, sem o fundo que os outros botões do calendário só têm com o ponteiro em cima.
- `Select` com busca, quando obrigatório e vazio, mostra "Selecione uma opção da lista." embaixo do campo, como o `SelectControl` já fazia. Antes, só aparecia o balão do navegador.
- `DateField` diz o período aceito quando a data digitada existe mas está fora dele. Antes, o balão do navegador pedia o formato dd/mm/aaaa, que já estava certo.
- A opção desabilitada, que também leva avisos como "Continue digitando para achar outros.", passa a ter contraste de leitura. Antes, ficava perto de 3:1.
- A lista de opções não reserva espaço para um aviso vazio, e a folga fica igual em cima e embaixo.
- A lista de `Select`, `Multiselect` e `Dropdown` acompanha a largura do campo, com 320 px de folga em campos estreitos, e a opção comprida quebra linha. Antes, ela se espalhava para fora da janela.

## Não lançado · ui-react 1.1.0-preview.26-readability.69

- A ajuda e o erro de `Checkbox` ficam logo abaixo do rótulo e alinhados a ele. Antes, ficavam mais perto do elemento seguinte do que da própria caixa.
- `FileUpload` quebra o nome comprido dentro da coluna, alinha "Remover arquivo" ao nome e devolve o foco a "Escolher arquivo" depois de remover. Antes, o nome alargava a página, e o foco se perdia.

## Não lançado · ui-react 1.1.0-preview.26-readability.68

- `Modal` e `Drawer` continuam abertos enquanto gravam, mesmo com Esc repetido. Antes, o segundo Esc fechava a janela no Chrome sem avisar a tela, e a mensagem de falha se perdia.

## Não lançado · ui-react 1.1.0-preview.26-readability.66

- `Modal` e `Drawer` ficam parados quando uma mensagem no fim do formulário é trazida para a tela. Antes, o valor escondido de um `SelectControl` criava rolagem na janela inteira, e o título e o botão de fechar podiam sair da tela em celulares menores.

## Não lançado · ui-react 1.1.0-preview.26-readability.65

- `Select` e `Multiselect` sem busca e sem opção escolhida respondem ao teclado: o foco entra na primeira opção. Antes, ficava no botão.
- `FileUpload` aceita `error`, para o problema achado dentro do arquivo, e deixa de dizer "pronto para envio" nesse caso. A recusa por formato cita os formatos aceitos ou o texto de `formatMessage`.
- `FileUpload` não desloca mais a janela quando o Tab passa por ele, e mostra em KB o limite abaixo de 1 MB.
- `Modal` e `Drawer` não somam a margem do primeiro e do último item ao recuo do corpo, e uma palavra maior que a janela quebra em vez de sumir.

## Não lançado · ui-react 1.1.0-preview.26-readability.64

- `FileUpload` ocupa a largura da coluna, como os outros campos. Antes, parava em 620 px.

## Não lançado · ui-react 1.1.0-preview.26-readability.63

- O botão `danger` escurece com o ponteiro em cima. Antes, ficava com a cor de destaque.
- O fechar de `Modal` e `Drawer` fica na linha do título, também quando há descrição.
- O cabeçalho fixo da `DataTable` não passa mais por cima de barras fixas da página.
- A contagem de registros e "Colunas" ficam na mesma linha de texto.

## Não lançado · ui-react 1.1.0-preview.26-readability.62

- `SelectControl` aceita `label`, `help`, `error` e `showRequired`, com a mesma anatomia dos outros campos. Sem `label`, continua usando só o `aria-label`.
- `Select` usa o mesmo recuo dos campos de texto e mantém uma linha: a opção longa termina em reticências e aparece inteira ao passar o ponteiro. Antes, o campo crescia.
- `Select`, `Multiselect`, `NumberField`, `DateField` e `TimeField` ocupam a largura da coluna, como `TextField`. Antes, paravam em 440 px.
- `Select` obrigatório sem busca mostra o asterisco no rótulo.

## Não lançado · ui-react 1.1.0-preview.26-readability.61

- `SelectControl` obrigatório mantém o foco quando é o primeiro campo inválido do formulário. Antes, o foco ia para o campo seguinte.

## Não lançado · ui-react 1.1.0-preview.26-readability.60

- As listas de `Select`, `Multiselect` e `Dropdown` abrem abaixo ou acima do campo e encurtam quando falta altura. Antes, iam para o lado e podiam cobrir outros controles.

## Não lançado · ui-react 1.1.0-preview.26-readability.59

- `DataTable` aceita `fill`, que ocupa a altura livre de uma coluna flex em vez do limite padrão.
- `Modal` aceita `size="full"`, para imagens e outros conteúdos que precisam da tela inteira.
- `Skeleton` aceita `variant="actions"`, que reserva a altura de um botão por linha em telas estreitas.
- Os destaques da tela de entrada aparecem sem passar por texto com pouco contraste.

## Não lançado · ui-react 1.1.0-preview.26-readability.58

- `SelectControl` obrigatório mostra "Selecione uma opção da lista." ao enviar sem escolha. Antes, o envio parava sem nenhum aviso.

## Não lançado · ui-react 1.1.0-preview.26-readability.57

- `DataTable` define a largura das colunas pelo título, com mínimo de 7,5rem e máximo de 11,5rem, e reparte o espaço livre na mesma proporção. Antes, todas tinham no mínimo 9rem. A variável interna `--wl-table-column-min` deixou de existir.

## Não lançado · ui-react 1.1.0-preview.26-readability.56

- `Multiselect` com `loadOptions` volta a buscar a próxima página quando a lista termina de se posicionar. Antes, às vezes parava nas primeiras opções.

## Não lançado · ui-react 1.1.0-preview.26-readability.55

- Modal e Drawer aceitam `mobilePlacement="center"` para abrir no centro em telas estreitas. O padrão continua preso à borda inferior. No `DataTable`, a opção é `detailsPlacement`.
- No celular, tocar no cartão da tabela abre os detalhes, como a linha já fazia no computador. Links e botões internos mantêm a própria ação.
- `TextareaField` só pode ser redimensionado na vertical.

## Não lançado · ui-react 1.1.0-preview.26-readability.54

- Modal e Drawer mostram o botão de cancelar com contorno, distinto da ação principal.

## Não lançado · ui-react 1.1.0-preview.25

- Adiciona busca inline e envio do valor selecionado ao `Select`, além de opções públicas de layout para botões e formulários.

## Não lançado · ui-react 1.1.0-preview.24

- Corrige a rolagem dupla de Modal e Drawer: o layout flexível respeita a altura interna do diálogo, mantendo cabeçalho e rodapé visíveis enquanto somente o corpo rola.

Versões seguem [versionamento semântico](https://semver.org/lang/pt-BR/), com alterações registradas por versão.

## Não lançado

- Unifica o catálogo no site React. O servidor local redireciona os endereços antigos, e a auditoria de acessibilidade percorre as views do catálogo atual.

## 1.0.1 · Selects padronizados

- Catálogo e paginações passam a reutilizar o Select Will Labs em React e JavaScript; o texto e a seta respeitam o padding do componente.
- Painel React adapta a largura ao conteúdo e mantém a largura mínima do gatilho, alinhado ao Select do guia original.

## 1.0.0 · Design system React (Sprint 1)

- Pacotes `@will-labs/tokens`, `@will-labs/ui` e `@will-labs/ui-react` preparados para o npm público: licença MIT, repositório, acesso público e README com instalação ([ADR-014](docs/adr/ADR-014-publicacao-npm.md)).
- Workflow de release por tag com trusted publishing e provenance, e `npm run pack:check` no CI.
- Pacote `@will-labs/ui-react` com 40 componentes exportados, tokens semânticos e 8 temas.
- Catálogo React publicado no GitHub Pages.
- Padrões de engenharia em `docs/padroes`.
- CI com formato, lint, tipos, mensagens de commit, testes de navegador e auditoria axe.

## Versões anteriores

O guia HTML v2.x foi a base desta versão. Seus relatórios e notas foram removidos do repositório; o estado de partida continua disponível na tag [`baseline-v2.3`](https://github.com/Will-Ifes/will-labs/tree/baseline-v2.3) e no histórico do Git.
