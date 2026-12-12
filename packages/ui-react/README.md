# @will-labs/ui-react · v1

## Instalação

```bash
npm install @will-labs/ui-react react react-dom
```

Requer React 19.3 ou superior. `@will-labs/tokens` e `@will-labs/ui` são instalados junto e fornecem o CSS importado abaixo.

## Uso

No repositório, a API é consumida por `apps/site` no catálogo, no Lab demonstrativo e em Fluxos. Os componentes recebem dados e ações por props; não importam conteúdo de página.

Componentes: Button, IconButton, Surface, TextField, TextareaField, NumberField, DateField, TimeField, FileUpload, Select, Multiselect, ValidationMessage, Divider, Tag, Switch, Tabs, Code, Table, Banner, EmptyState, Progress, Stepper, Wizard, LabPage, Modal, Drawer, Popover, FloatingWidget, Dropdown, ContextMenu, Tooltip, Toast, Skeleton, Avatar, ImageFigure, Carousel, Diagram e Comparison. O pacote usa os tokens de `@will-labs/tokens` e as classes de `@will-labs/ui/styles.css`; essa dependência de CSS é transitória enquanto os estilos são migrados.

O contêiner define o espaçamento entre `Surface`s. Use `gap: var(--wl-gap)` em uma grade ou em um flexbox vertical. Em um layout lado a lado, `align-items: stretch` alinha o topo e iguala a altura dos cards da mesma linha.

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

`Select` com `searchMode="inline"` usa o mesmo campo editável para buscar e
mostrar a seleção. Aceita opções locais ou `loadOptions` com cancelamento,
confirma apenas uma opção da lista, mantém o valor anterior ao cancelar e
permite limpar a seleção com `clearable`. Use `name` para enviar o valor
confirmado no formulário e `required` para exigir uma opção. O modo padrão
continua a apresentar um botão e, na busca remota, o filtro no menu.

`FormGrid` oferece `columns="single"` para uma coluna e `columns="auto"` para
encaixar controles conforme o espaço disponível. `Button` oferece
`layout="leading"` para conteúdo alinhado ao início em largura total.
`ButtonLink` usa a aparência de botão com semântica de link e pode receber o
componente de navegação do consumidor pela prop `as`.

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

### CartesianChart

Original SVG implementation in preview.7. Required: label, kind (area or bar),
data (id, label, values record), series (key, label). Optional defaults:
height=253, formatValue/formatAxis=pt-BR number, showLegend=true, loading=false,
error. Series accept tone=accent, fill=false and strokeWidth=2. No financial or
product logic is included. Values must be finite; ids/series keys must be unique.
Area uses evenly spaced categories and bounded smooth curves; bar is horizontal
and supports signed/zero values. Duplicate/missing/invalid data show an error;
empty and loading use library states. A single point stays visible.

Container width is observed and cleaned up on unmount. The named slider reads
intervals with arrows/Home/End; Escape closes the tooltip. Pointer/touch selects
the nearest interval. Values remain exact through consumer formatters. SVG titles,
series legend and the consumer's detailed table provide complementary context.
Tooltips do not contain interactive actions. No animation, zoom, stacking or data
fetching. Long category labels need an appropriate short display label. Unit tests
cover axes, bounded curves, signed/zero data, states and keyboard inspection;
consumer tests cover real series, periods, resize, themes and table equivalence.

### SegmentedControl

Required label, options (value/label), value and onChange. disabled defaults false;
individual options may be disabled. Uses existing Button, pressed state and a
named group. Arrows/Home/End select and focus enabled choices. Coarse-pointer
buttons have a minimum 44px target; no business-specific period knowledge.

### Native multiselect form integration

Multiselect adds optional name/form. When name is supplied, an internal native
multiple select submits one entry per selected id, with standard disabled
fieldset behavior. Without name no form entries are created. Consumers use
FormData.getAll(name); serialization to a domain format belongs in the product.
Select/Multiselect reference their popup id only while the popup is mounted.
FileUpload accepts maxBytes=null to explicitly retain an uncapped local-file
workflow; the default remains 2 MB and server limits still apply.

FloatingLayer mounts under the anchor's closest native dialog when present,
otherwise under document.body. This keeps nested selectors/menu options in the
modal top layer. Escape closes the innermost popup and returns focus to its
trigger. Initial focus is applied synchronously after the positioned layer
mounts, avoiding a later animation-frame focus steal. Modal/form business
confirmation and pending locks remain consumer-owned.

### ScheduleCalendar

Calendário controlado por datas civis ISO (`YYYY-MM-DD`), sem inventar um horário para eventos que só têm data. Propriedades obrigatórias: `label`, `date`, `today`, `view`, `events`, `onDateChange`, `onViewChange`, `onDaySelect` e `onEventSelect`. Opcionais: `selectedDate`, `loading` (padrão `false`) e `emptyLabel`.

`CalendarEvent` contém `id`, `date` e `title`; `description`, `time` e `tone` são opcionais. `time` é texto já formatado pelo consumidor, e `tone` é `info`, `success`, `warning` ou `danger`. Não coloque regra de negócio, consulta HTTP ou dados secretos nesses eventos.

`calendarRange(date, view)` retorna o intervalo civil exibido, incluindo os dias adjacentes do mês; `calendarShift(date, days)` desloca dias sem depender do fuso do navegador. O calendário preserva os controles durante `loading`, mostrando skeleton nos eventos. O consumidor busca apenas o intervalo, aplica filtros/ordenação e resolve o evento selecionado em drawer/modal. No celular a semana permite rolagem horizontal; o consumidor posiciona a lista lateral abaixo do calendário. A exibição de uma data não reserva automaticamente um horário ou capacidade de recepção.

Calendário de recepção: `time`/`endTime` posicionam os eventos em grades horárias nas visões dia e semana. Solicitações sem horário ficam na faixa “A combinar”. O mês usa itens compactos com tooltip; o corpo livre inteiro do dia é selecionável. A biblioteca não cria períodos de permanência. `selectedDate` tem destaque suave separado do foco de teclado.

`CartesianChart` mantém tooltip de leitura e abre Popover ao clicar ou pressionar Enter/Espaço. `ChartDatum.details` adiciona informações ao detalhamento sem mudar as séries. `Popover` também aceita `open`, `anchorRef` e `onClose(returnFocus)` para acionadores existentes, mantendo a API de `trigger`. A coluna de ações de DataTable usa largura intrínseca mínima e preserva a área de clique do menu.

### ExperienceLayout

Composição de entrada e recuperação. Propriedades obrigatórias: `brand`, `eyebrow`, `title`, `description` e `children`. O produto fornece os textos, formulário e ações; a biblioteca não autentica nem concede permissões. `variant` aceita `arrival` (padrão), `missing` e `restricted`. `contained` adapta a composição a uma área interna; `footer` é opcional.

A cena vetorial é decorativa. Movimento contínuo pode ser pausado/retomado pelo controle visível. `prefers-reduced-motion: reduce` desativa animações e transições e remove o controle desnecessário. A composição conserva os tokens do tema no conteúdo e usa uma área narrativa com contraste independente. Em telas estreitas, os painéis se empilham.
