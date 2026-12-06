# @will-labs/ui-react · v1

## Instalação

```bash
npm install @will-labs/ui-react react react-dom
```

Requer React 19.3 ou superior. `@will-labs/tokens` e `@will-labs/ui` são instalados junto e fornecem o CSS importado abaixo.

## Uso

No repositório, a API é consumida por `apps/site` no catálogo, no Lab demonstrativo e em Fluxos. Os componentes recebem dados e ações por props; não importam conteúdo de página.

Componentes: Button, IconButton, Surface, TextField, TextareaField, NumberField, DateField, TimeField, FileUpload, Select, Multiselect, ValidationMessage, Divider, Tag, Switch, Tabs, Code, Table, Banner, EmptyState, Progress, Stepper, Wizard, LabPage, Modal, Drawer, Popover, FloatingWidget, Dropdown, ContextMenu, Tooltip, Toast, Skeleton, Avatar, ImageFigure, Carousel, Diagram e Comparison. O pacote usa os tokens de `@will-labs/tokens` e as classes de `@will-labs/ui/styles.css`; essa dependência de CSS é transitória enquanto os estilos são migrados.

```tsx
import "@will-labs/tokens/semantic.css";
import "@will-labs/ui/styles.css";
import "@will-labs/ui-react/styles.css";
import { Button, TextField } from "@will-labs/ui-react";
```

`npm run build` gera declarações TypeScript e bundles. `CHROME_PATH=/usr/bin/google-chrome npm run test:react` valida o uso real em `apps/site`. Os seletores, overlays, calendário e upload têm contratos React e testes de integração. As 57 entradas ativas do índice já abrem views React; a remoção do legado e a validação em Firefox/Safari e com leitor de tela permanecem pendentes. A v1 define a primeira linha de pacote, não homologação completa de todos os componentes.

## Multiselect

`Multiselect` recebe `value`, `onChange`, `options` ou `loadOptions`, além de `display: "summary" | "tags"` (resumo compacto por padrão; tags removíveis abaixo do campo), `maxVisibleTags` para resumir seleções longas em `+N selecionados` e `maxSelected` para limitar escolhas. Os itens ocultos no resumo continuam selecionados e disponíveis na lista. A busca local ignora acentos e diferenças de caixa; o carregamento remoto continua paginado e cancelável.

## Camadas contextuais

`Popover` aceita `trigger: ReactNode`, `title`, `children`, `placement: auto | top | bottom | left | right`, `align`, `triggerVariant` e ação opcional. Conteúdo interativo abre como diálogo não modal; Escape devolve foco ao acionador.

`FloatingWidget` aceita `label`, `title`, `children`, `icon`, `position: bottom-right | bottom-left | top-right | top-left`, `notificationCount`, `open`, `defaultOpen` e `onOpenChange`. Usa o mesmo posicionador de viewport e não inclui integração de chat. Ambos aparecem no catálogo React em Seleção e campos.

## Prévia 1.1 — aplicações de gestão

`DataTable`: label, columns e rows são obrigatórios. Cada DataRow tem id interno
(não exibido), cells e search. actions e details são opcionais. A tabela oferece
filtro e ordenação da coleção recebida; a aplicação continua responsável pela
busca, ordenação global e paginação no servidor. Acima de 50 linhas renderiza uma
janela com linhas de 80px, overscan e detalhes completos no drawer. Conteúdo longo
é truncado somente nessa janela. Não usar altura variável sem adaptar a medição.

`ActionMenu`: label e items obrigatórios. Item tem id, label e onSelect;
disabled e danger opcionais. trigger padrão é ⋮; point permite menu contextual.
Menu usa FloatingLayer, fecha com Escape, navega por setas/Home/End e não propaga
clique para a linha. A aplicação confirma operações críticas antes da mutação.

`SelectControl`: adaptador de formulário sobre Select, com options como children,
value/onChange ou defaultValue, name, required e aria-label. O select nativo
auxiliar serve a FormData e validação; a apresentação e navegação são do Select.
Não usar selectedOptions após callback assíncrono: leia o valor no evento.

Frontend apresenta/valida campos e estados; backend decide autorização,
consistência, persistência e validade; ambos validam limites de entrada.
Esta versão é uma prévia local, não uma publicação no registro npm.

### Padrões responsivos (prévia 1.1.0-preview.2)

DataTable renderiza tabela acima de 650px e cards abaixo desse limite, reagindo a
resize/orientação. Cards têm campos rotulados e ações por toque; dados completos
abrem no Drawer. No celular, dialogs/drawers usam apresentação inferior, com
conteúdo rolável e ações visíveis. Tabs usam faixa horizontal com scroll-snap;
a navegação por teclado revela a aba ativa sem mover o restante da página.
Select usa chevron SVG de 16px, alinhado ao centro e com padding dos tokens.
O consumidor deve agrupar tamanho de página e anterior/próxima no mesmo bloco.

### Paginação e tabelas (prévia 1.1.0-preview.3)

Pagination recebe page, pages, count, pageSize, onPageChange e onPageSizeChange.
Agrupa contagem, tamanho da página e navegação; assume pelo menos uma página e
bloqueia anterior/próxima nos limites. O consumidor mantém consulta/persistência.
DataTable usa ícones SVG de ordenação com aria-sort e divisórias entre colunas.
Botões, inclusive âncoras com ui-button, não usam sublinhado nos estados visuais.

LoadingState (prévia 1.1.0-preview.4) combina Skeleton com status acessível, aria-busy e movimento reduzido. label, title e lines são opcionais. title serve para antecipar o título da tela enquanto seu código carrega.

### Checkbox

`Checkbox` (1.1.0-preview.5) exige `label`. Herda os atributos públicos de input,
exceto type/children; aceita `checked` + `onChange` ou `defaultChecked`, name,
value, disabled, required, help, error e ref. Controla o valor somente quando o
consumidor fornece checked; não contém regras de compartilhamento ou de produto.
Semântica nativa, label associado, descrições combinadas e estado de erro.
O alvo do label tem pelo menos 44px; a seleção binária não tem indeterminate.
Teste unitário em test/Checkbox.test.tsx e integração por teclado no Wert Flow.

### Catálogo público

`@will-labs/ui-react/catalog.json` contém contratos derivados de TypeScript,
versão, commit e digest das fontes. Valores padrão literais são extraídos do
código. Metadados de design curados são separados dos tipos; componentes antigos
sem curadoria ficam explicitamente parciais. Tipos não certificam acessibilidade,
responsividade ou qualidade visual. Não editar o catálogo para encobrir uma API:
regenere com o comando catalog do AI Studio e valide o pacote/consumidor.

### Shared form contracts

In `1.1.0-preview.6`, `TextField` adds optional `labelHidden=false` and
`leadingIcon` (decorative ReactNode). The required label remains associated even
when visually hidden; unlabeled inline search presentation has no outer margin.
Existing native input props/ref and default size `medium` remain supported.
`TextField` and `TextareaField` merge external descriptions with help/error and
preserve caller invalid state; a nonempty error always sets invalid=true.

`Modal`/`Drawer` retain required open/onClose/title/children and optional footer,
triggerRef. They add optional description and dismissible=true. Setting
`dismissible=false` blocks Escape, backdrop and close button; the consumer must
also disable its own cancel actions while pending. Focus returns to the explicit
trigger or opening element on close/unmount. Forms may live in children with an
id, with a submit button in footer associated by the native form attribute.

`FileUpload` retains label/accept/maxBytes/onChange. It adds optional id, name,
disabled=false and inputRef for native form association. It accepts extensions,
exact MIME types or MIME wildcards, validates byte size, clears rejected input,
and blocks selection/drop when disabled, including an enclosing fieldset.
No network upload is performed. Existing image previews remain available;
non-image files use the same generic presentation. Validation in the server is
still required. Contract tests: test/SharedForms.test.tsx.

`FormGrid` is a native fieldset with standard attributes, including disabled,
children and className. It supplies two columns and token spacing on desktop,
one column up to 650px, and removes outer margins from child library fields.
Domain field order/full-width spans remain in the consumer.
`SelectControl` also synchronizes its native form value and visible selection
when a standard bubbling change event is dispatched (for local file imports).

TextField/TextareaField accept optional showRequired=false. When enabled on a
required control, they show an asterisk marked aria-hidden,
preserving the label accessible name and native required validation.
