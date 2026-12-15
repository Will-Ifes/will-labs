import { nativeFor, nativeCode } from "./native-examples";
import { exampleCode, initial, options, type Values } from "./example-code";
import * as library from "@will-labs/ui-react";
import { fixed } from "./samples";
import { useRef, type ComponentType } from "react";
import { useState, type ComponentProps } from "react";
import {
  Button,
  Code,
  TextField,
  Select,
  Multiselect,
  Checkbox,
  Banner,
  SelectControl,
  Avatar,
  Progress,
  Tag,
  TableColumnPicker,
  Surface,
  SegmentedControl,
} from "@will-labs/ui-react";
import metadata from "../../../../../packages/ui-react/component-catalog.json";
import mapping from "./catalog-map.json";
import "./playground.css";

const descriptions: Record<string, string> = {
  label:
    "Nome legível do controle. Use uma frase curta que indique o que preencher.",
  title: "Título que identifica o conteúdo ou a ação.",
  children: "Conteúdo inserido entre as tags do componente.",
  disabled: "Impede interação quando a ação não está disponível.",
  disabledReason: "Explica por que a ação está indisponível.",
  variant:
    "Hierarquia visual. Reserve a ação primária para o próximo passo principal.",
  size: "Densidade visual. Use o mesmo tamanho nos controles de uma linha.",
  loading: "Mostra o andamento enquanto a ação aguarda confirmação.",
  clearable: "Permite remover a seleção pelo próprio campo.",
  searchable: "Permite digitar um termo no controle, sem outra busca no menu.",
  help: "Orientação permanente abaixo do campo.",
  error: "Mostra a correção necessária junto ao controle.",
  options: "Lista de opções com identificador e rótulo.",
  value: "Valor controlado pela tela. Atualize no evento correspondente.",
  onChange: "Recebe a alteração para sincronizar o estado.",
  onClose: "Solicita ao consumidor que feche a camada.",
  kind: "Define a intenção da mensagem e seu ícone.",
  draggable: "Permite mover o painel sem sair da área visível.",
  interactive: "Habilita zoom, rotação e restauração da imagem.",
  rows: "Linhas do conjunto de dados.",
  columns: "Cabeçalhos na ordem das células.",
  caption: "Nome da tabela e da região de rolagem para leitores de tela.",
  pageSizes: "Quantidades de linhas oferecidas no seletor do rodapé.",
  initialPageSize: "Quantidade de linhas exibida quando a tabela abre.",
  items:
    "Cards na ordem de navegação. Cada item recebe um título, um texto e uma ação opcional.",
  visibleCount:
    "Quantidade máxima de cards inteiros na faixa. A largura disponível reduz esse valor em telas estreitas.",
  selectedDate: "Data destacada como selecionada, no formato AAAA-MM-DD.",
  today: "Data de referência do botão Hoje, no formato AAAA-MM-DD.",
  onDaySelect: "Recebe a data ativada na grade ou na lista da semana.",
  onEventSelect: "Recebe o identificador do compromisso ativado.",
  emptyLabel: "Texto exibido nos dias sem compromissos.",
  pageSize: "Quantidade de opções pedida em cada lote.",
  closeOnSuccess:
    "Fecha a camada depois que a ação assíncrona termina com sucesso.",
  loadingLabel:
    "Nome acessível usado enquanto o indicador de carregamento está ativo.",
  imageFit: "Define como a imagem se encaixa na área disponível.",
  id: "Identificador único para associar rótulos ou descrições ao elemento.",
  "aria-label":
    "Dê um nome acessível a controles sem texto, como um botão de fechar.",
  "aria-describedby":
    "Liste os IDs dos textos de ajuda e erro, separados por espaço.",
  "aria-labelledby": "Indique o ID do título visível que dá nome ao controle.",
  onClick: "Execute a ação ao ativar o controle com o mouse ou teclado.",
  onBlur: "Valide o preenchimento quando o foco sair do campo.",
  onFocus: "Apresente ajuda contextual ao receber foco, sem deslocá-lo.",
  onKeyDown:
    "Trate teclas enquanto o controle tem foco. Preserve Tab e os atalhos nativos.",
  onSelect:
    "Receba a opção escolhida e confirme sua identidade antes de aplicar a ação.",
  className:
    "Use uma classe do projeto somente quando as variantes públicas não cobrirem o layout.",
  type: "Escolha o comportamento nativo do controle. Em formulários, reserve submit para o envio.",
  defaultValue:
    "Valor inicial para uso sem controle externo. Não combine com value.",
  placeholder:
    "Mostre um exemplo do formato aceito. Mantenha o rótulo visível.",
  required: "Exija o preenchimento para enviar o formulário.",
  tabIndex: "Use 0 para entrar na ordem natural ou -1 para foco programático.",
  name: "Nome usado para identificar o conteúdo.",
  open: "Controla a visibilidade da camada.",
  loadOptions:
    "Carrega opções conforme a consulta. Respeite o sinal de cancelamento.",
};
function describeProp({ name, event }: Prop) {
  if (Object.hasOwn(descriptions, name)) return descriptions[name];
  if (name.startsWith("aria-"))
    return (
      "Informa às tecnologias assistivas o atributo " +
      name +
      ". Preserve o valor nativo quando o controle já o fornece."
    );
  if (event) {
    const phase = name.endsWith("Capture") ? " na fase de captura" : "";
    return (
      "Registre uma função para responder a " +
      name.replace(/^on/, "").replace(/Capture$/, "") +
      phase +
      ". Evite duplicar a ação do controle."
    );
  }
  return undefined;
}
const examples: Record<string, string> = {
  ButtonLink:
    "Abra um destino com destaque de ação. Mantenha href válido para permitir abrir em nova aba.",
  RotatingText:
    "Alterne mensagens breves de apresentação. Mantenha as instruções essenciais em texto estático.",
  IconButton:
    "Use em barras compactas para ações reconhecíveis. Descreva a ação em aria-label.",
  Surface:
    "Agrupe dados de um mesmo assunto com um título. Separe assuntos independentes em cartões diferentes.",
  Divider: "Separe blocos relacionados sem criar um novo nível de navegação.",
  Tag: "Identifique uma categoria curta. Inclua o estado em texto para dispensar a interpretação da cor.",
  Switch:
    "Ative uma preferência binária de efeito imediato. Para escolha enviada depois, use Checkbox.",
  Tabs: "Separe visões do mesmo assunto. Use as setas para alternar as abas sem sair da página.",
  Code: "Apresente trechos copiáveis na linguagem do exemplo e remova dados privados.",
  Table:
    "Compare conjuntos locais pequenos com colunas identificadas. Para consulta no servidor, use DataTable.",
  ActionMenu:
    "Agrupe ações secundárias de um registro. Deixe a ação mais usada visível fora do menu.",
  Stepper:
    "Indique o avanço em etapas conhecidas. Use Wizard se cada etapa exigir validação.",
  Wizard: "Divida tarefas longas em etapas e valide cada uma antes de avançar.",
  LabPage:
    "Apresente uma experiência com objetivo, prática e orientações de produção.",
  TextareaField:
    "Colete conteúdo com várias linhas e explique os limites antes do preenchimento.",
  NumberField:
    "Use para quantidades que aceitam incremento. Preserve códigos com zeros iniciais em TextField.",
  EmptyState:
    "Explique por que não há dados e indique como começar ou limpar filtros.",
  Progress:
    "Mostre progresso mensurável de uma operação. Use LoadingState se a duração for desconhecida.",
  FloatingLayer:
    "Ancore uma camada a um controle existente. Para uma explicação simples use Tooltip.",
  FloatingPanel:
    "Abra um painel auxiliar sem bloquear o trabalho. Arraste pelo título ou mova pelo teclado.",
  Modal:
    "Peça uma decisão que bloqueia a continuação. Mantenha uma saída explícita e devolva o foco.",
  Drawer: "Mostre os detalhes de um registro sem perder o contexto da lista.",
  Popover:
    "Revele detalhes breves com um acionador. Reserve tarefas extensas para o Drawer.",
  Dropdown:
    "Ofereça comandos independentes. Para manter um valor escolhido use Select.",
  Tooltip:
    "Descreva um controle ao focar ou passar o ponteiro. Mantenha instruções obrigatórias visíveis.",
  SelectControl:
    "Use como substituto de um select nativo em formulários com uma lista curta de opções.",
  FieldLabel:
    "Associe o rótulo ao id do campo. O placeholder serve para exemplos de preenchimento.",
  ValidationMessage:
    "Informe como corrigir o campo e associe a mensagem ao controle.",
  DateField:
    "Permita digitar a data ou escolher no calendário. Valide o intervalo aceito.",
  TimeField:
    "Colete um horário e identifique o fuso quando houver usuários em locais diferentes.",
  FileUpload:
    "Mostre os tipos aceitos antes da escolha e confirme a validação no servidor.",
  Toast:
    "Confirme resultados breves. Mantenha problemas que precisam de correção junto ao campo.",
  Skeleton:
    "Reserve o espaço do dado pendente e mantenha rótulos e ações estáticas.",
  LoadingState:
    "Informe a operação em andamento quando ainda não houver uma porcentagem confiável.",
  ContextMenu:
    "Ofereça atalhos sobre um objeto. Mantenha as mesmas ações disponíveis por teclado.",
  Avatar:
    "Identifique a pessoa junto ao nome e use iniciais quando a imagem faltar.",
  Carousel:
    "Explore uma sequência por arraste ou teclado. Mantenha controles para quem não usa gestos.",
  Diagram:
    "Mostre relações entre etapas. Dê uma descrição a cada ponto para facilitar a leitura.",
  Comparison:
    "Compare duas abordagens da mesma tarefa e explique a diferença no texto.",
  Pagination:
    "Navegue por um conjunto com total conhecido. Atualize página e total após a resposta.",
  Checkbox:
    "Permita escolhas independentes ou aceite explícito antes de enviar o formulário.",
  FormGrid:
    "Alinhe campos da mesma seção e preserve a ordem de leitura em telas estreitas.",
  SegmentedControl:
    "Alterne entre poucas opções mutuamente exclusivas. Para listas longas use Select.",
  CartesianChart:
    "Compare categorias em barras ou evolução em área. Forneça os valores em texto.",
  ExperienceLayout:
    "Combine apresentação e tarefa principal mantendo o formulário acessível em telas pequenas.",
  CinematicMedia:
    "Use mídia de apoio com uma imagem estática alternativa e respeite a redução de movimento.",
  Button: "Use para executar uma ação. Para navegar, prefira um link.",
  TextField: "Colete uma resposta curta. Para várias linhas use TextareaField.",
  Select:
    "Escolha uma opção conhecida. Habilite busca quando a lista for extensa.",
  Multiselect:
    "Use para combinar escolhas independentes e permitir a remoção individual.",
  Banner:
    "Apresente uma condição persistente que afeta a página. Para confirmações breves use Toast.",
  ScheduleCalendar:
    "Mostre compromissos em um período e responda às mudanças de dia, semana ou mês.",
  ImageFigure:
    "Apresente uma figura com descrição alternativa. Ative a exploração visual para detalhes.",
  FloatingWidget:
    "Ofereça ajuda contextual durante o trabalho. Evite bloquear a tarefa principal.",
  NotificationBadge:
    "Exiba a contagem junto ao controle. Inclua o total no nome acessível do botão que abre as notificações.",
  DataTable:
    "Compare registros paginados. Dê nomes estáveis às colunas e preserve a largura.",
  TableColumnPicker:
    "Coloque o seletor perto dos filtros da tabela e mantenha as colunas ocultas no estado do consumidor.",
};
function Sample({
  name,
  values: v,
  change,
}: {
  name: string;
  values: Values;
  change: (next: Values) => void;
}) {
  const anchorRef = useRef<HTMLButtonElement>(null);
  const [panel, show] = useState(false);
  const [feedback, notify] = useState("");
  const update = (key: string, value: string | number | boolean) =>
    change({ ...v, [key]: value });
  const callbacks: Record<string, (value: never) => void> = {
    onClose: () =>
      name === "FloatingPanel" ? show(false) : update("open", false),
    onComplete: () => notify("Etapas concluídas."),
    onChange: (value) =>
      name === "FileUpload"
        ? notify("Arquivo recebido localmente.")
        : update("value", value),
    onSelect: () => notify("Opção escolhida."),
    onValueChange: (value) => update("value", value ?? 0),
    onCheckedChange: (value) => update("checked", value),
    onPageChange: (value) => update("page", value),
    onPageSizeChange: (value: number) =>
      change({
        ...v,
        page: 1,
        pageSize: value,
        pages: Math.ceil(Number(v["count"]) / value),
      }),
    onDateChange: (value) => update("date", value),
    onViewChange: (value) => update("view", value),
    onDaySelect: () => notify("Dia escolhido."),
    onEventSelect: () => notify("Evento escolhido."),
  };
  const events = Object.fromEntries(
    components
      .find((c) => c.name === name)
      ?.contract.props.filter((p) => p.required && p.name in callbacks)
      .map((p) => [p.name, callbacks[p.name]]) ?? [],
  );
  const Preview = Reflect.get(library, name) as ComponentType<
    Record<string, unknown>
  >;

  const [one, setOne] = useState("");
  const [many, setMany] = useState<ComponentProps<typeof Multiselect>["value"]>(
    [],
  );
  const [hidden, setHidden] = useState<string[]>([]);
  switch (name) {
    case "TableColumnPicker":
      return (
        <TableColumnPicker
          label={String(v["label"])}
          columns={["Nome", "Área"]}
          hidden={hidden}
          onChange={setHidden}
        />
      );
    case "Button":
      return <Button {...(v as ComponentProps<typeof Button>)} />;
    case "Banner":
      return (
        <Banner
          title={String(v["title"])}
          kind={(v["kind"] as ComponentProps<typeof Banner>["kind"]) ?? "info"}
        >
          {String(v["children"])}
        </Banner>
      );
    case "Avatar":
      return <Avatar {...(v as ComponentProps<typeof Avatar>)} />;
    case "Progress":
      return <Progress {...(v as ComponentProps<typeof Progress>)} />;
    case "Tag":
      return <Tag>{String(v["children"])}</Tag>;
    case "TextField":
      return <TextField label={String(v["label"])} {...v} />;
    case "Select":
      return (
        <Select
          label={String(v["label"])}
          {...v}
          options={options}
          value={one}
          onChange={setOne}
        />
      );
    case "Multiselect":
      return (
        <Multiselect
          label={String(v["label"])}
          {...v}
          options={options.map((o) => ({ id: o.value, label: o.label }))}
          value={many}
          onChange={setMany}
        />
      );
    case "SelectControl":
      return (
        <SelectControl aria-label={String(v["aria-label"])}>
          <option>Design</option>
          <option>Produto</option>
        </SelectControl>
      );
    default:
      return (
        <>
          {name === "FloatingLayer" && (
            <button
              type="button"
              ref={anchorRef}
              onClick={() => update("open", true)}
            >
              Abrir camada
            </button>
          )}
          {name === "FloatingPanel" && !panel ? (
            <Button onClick={() => show(true)}>Abrir painel</Button>
          ) : (
            <Preview
              {...fixed[name]}
              {...v}
              {...events}
              {...(name === "FloatingLayer" ? { anchorRef } : {})}
            />
          )}
          {feedback && <p role="status">{feedback}</p>}
        </>
      );
  }
}
type Prop = {
  name: string;
  type: string;
  required: boolean;
  event: boolean;
  default?: unknown;
};
const components = metadata.components as {
  name: string;
  contract: { props: Prop[] };
}[];
export default function Playground({ view }: { view: string }) {
  const name = (mapping as Record<string, string>)[view]?.split(" ")[0];
  const [tab, setTab] = useState("props");
  const [copyStatus, setCopyStatus] = useState<{
    name: string;
    copied: boolean;
  }>();
  const copyName = async (property: string) => {
    try {
      await navigator.clipboard.writeText(property);
      setCopyStatus({ name: property, copied: true });
    } catch {
      setCopyStatus({ name: property, copied: false });
    }
  };
  const [showAll, setShowAll] = useState(false);
  const [query, setQuery] = useState("");
  const component = components.find((entry) => entry.name === name);
  const [v, change] = useState<Values>(name ? (initial[name] ?? {}) : {});
  if (!name || !component) return null;
  const native = nativeFor(name);
  const props = [...component.contract.props].sort(
    (a, b) =>
      Number(b.required) - Number(a.required) ||
      Number(b.name in v) - Number(a.name in v) ||
      a.name.localeCompare(b.name),
  );
  const term = query.trim().toLowerCase();
  const visibleProps = term
    ? props.filter((prop) =>
        (prop.name + " " + prop.type).toLowerCase().includes(term),
      )
    : showAll
      ? props
      : props.slice(0, 12);
  const sections = [
    ...(initial[name] ? [{ value: "preview", label: "Testar" }] : []),
    { value: "props", label: "Propriedades" },
    { value: "react", label: "React" },
    ...(native ? [{ value: "native", label: "JavaScript" }] : []),
  ];
  return (
    <Surface
      className="site-component-reference"
      title={`Referência de ${name}`}
    >
      <div className="site-playground">
        <SegmentedControl
          label="Seção da referência"
          value={tab}
          onChange={setTab}
          options={sections}
        />
        {tab === "preview" && (
          <div className="site-playground-preview">
            <div className="site-playground-sample">
              {examples[name] && <p>{examples[name]}</p>}
              <Sample key={name} name={name} values={v} change={change} />
            </div>
            <div className="site-editor">
              <h3>Controles do exemplo</h3>
              {Object.entries(v).map(([key, val]) => {
                const set = (value: string | boolean | number) =>
                  change({ ...v, [key]: value });
                const choices =
                  name === "Button" && key === "variant"
                    ? ["primary", "outline", "text", "quiet", "danger"]
                    : name === "Button" && key === "size"
                      ? ["small", "medium", "large"]
                      : name === "ScheduleCalendar" && key === "view"
                        ? ["day", "week", "month"]
                        : props
                            .find((p) => p.name === key)
                            ?.type.match(/["\x27][^"\x27]+["\x27]/g)
                            ?.map((s) => s.slice(1, -1));
                return typeof val === "boolean" ? (
                  <Checkbox
                    key={key}
                    label={key}
                    checked={val}
                    onChange={() => set(!val)}
                  />
                ) : choices?.length ? (
                  <Select
                    key={key}
                    label={key}
                    value={String(val)}
                    onChange={set}
                    options={choices.map((value) => ({ value, label: value }))}
                  />
                ) : (
                  <TextField
                    key={key}
                    label={key}
                    value={String(val)}
                    onChange={(e) =>
                      set(
                        typeof val === "number"
                          ? Math.min(
                              100,
                              Math.max(0, Number(e.target.value) || 0),
                            )
                          : e.target.value,
                      )
                    }
                  />
                );
              })}
              <Button
                size="small"
                variant="text"
                onClick={() => change(initial[name] ?? {})}
              >
                Restaurar valores
              </Button>
            </div>
          </div>
        )}
        {tab === "props" && (
          <div className="site-playground-reference">
            <TextField
              type="search"
              label="Buscar propriedade"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            {props.length > 12 && !term && (
              <Button
                size="small"
                variant="text"
                aria-pressed={showAll}
                onClick={() => setShowAll(!showAll)}
              >
                {showAll
                  ? "Mostrar propriedades principais"
                  : "Mostrar todas (" + props.length + ")"}
              </Button>
            )}
            {visibleProps.length > 0 && (
              <table
                className="site-property-table"
                aria-label="Propriedades do componente"
              >
                <thead>
                  <tr>
                    <th scope="col">Propriedade</th>
                    <th scope="col">Obrigatória</th>
                    <th scope="col">Tipo e detalhes</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleProps.map((prop) => {
                    const description = describeProp(prop);
                    return (
                      <tr key={prop.name}>
                        <th scope="row">
                          <div className="site-property-name">
                            <code>{prop.name}</code>
                            <Button
                              type="button"
                              variant="text"
                              size="small"
                              layout="icon"
                              aria-label={"Copiar " + prop.name}
                              title={"Copiar " + prop.name}
                              onClick={() => void copyName(prop.name)}
                            >
                              <svg
                                viewBox="0 0 20 20"
                                width="16"
                                height="16"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.8"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                                focusable="false"
                              >
                                {copyStatus?.copied &&
                                copyStatus.name === prop.name ? (
                                  <path d="m4.5 10 3.5 3.5 7.5-7.5" />
                                ) : (
                                  <>
                                    <rect
                                      x="7"
                                      y="7"
                                      width="9.5"
                                      height="9.5"
                                      rx="2"
                                    />
                                    <path d="M13 4.5V4a1.5 1.5 0 0 0-1.5-1.5H5A1.5 1.5 0 0 0 3.5 4v6.5A1.5 1.5 0 0 0 5 12h.5" />
                                  </>
                                )}
                              </svg>
                            </Button>
                          </div>
                        </th>
                        <td>
                          <span
                            className="site-property-required"
                            data-required={prop.required}
                          >
                            {prop.required ? "Sim" : "Não"}
                          </span>
                        </td>
                        <td>
                          <code>{prop.type}</code>
                          {description && <p>{description}</p>}
                          {prop.default !== undefined && (
                            <small>
                              Valor padrão <code>{String(prop.default)}</code>
                            </small>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
            <p className="site-property-copy-status" role="status">
              {copyStatus?.copied
                ? copyStatus.name + " copiada."
                : copyStatus &&
                  "Não foi possível copiar. Selecione o nome para copiá-lo manualmente."}
            </p>
            {!visibleProps.length && (
              <p role="status">Nenhuma propriedade encontrada.</p>
            )}
          </div>
        )}
        {tab === "react" && <Code language="tsx" code={exampleCode(name, v)} />}
        {tab === "native" && native && (
          <Code language="js" code={nativeCode(native)} />
        )}
      </div>
    </Surface>
  );
}
