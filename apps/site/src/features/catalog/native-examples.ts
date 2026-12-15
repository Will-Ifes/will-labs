export const poster =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="90"><rect width="160" height="90" fill="teal"/></svg>',
  );
export const options = [
  { label: "Primeiro", value: "a" },
  { label: "Segundo", value: "b" },
];
export const actions = [{ id: "open", label: "Abrir", onSelect: () => {} }];
const steps = options.map((o) => ({ ...o, title: o.label, content: o.label }));
export const examples: Record<string, Record<string, unknown>> = {
  Button: { label: "Salvar" },
  IconButton: { label: "Fechar" },
  Surface: { title: "Cartão" },
  Input: { label: "Nome" },
  Tag: { label: "Novo", text: "Novo" },
  Banner: { title: "Atenção", text: "Revise os dados." },
  Notice: { title: "Atenção", text: "Revise os dados." },
  Switch: { label: "Ativo" },
  Tabs: { items: steps },
  Code: { code: "let a = 1" },
  Table: { columns: ["Nome"], rows: [["Ana"]], caption: "Lista" },
  Diagram: {
    title: "Fluxo",
    nodes: [{ id: "a", title: "Início", x: 10, y: 10 }],
  },
  Comparison: { secure: "Ok", vulnerable: "Erro" },
  LabPage: {
    title: "Exemplo",
    learn: "Uso",
    tryContent: "Exemplo",
    code: "let a=1",
    architecture: "Arquitetura",
    test: "Teste",
    production: "Prod",
    related: "Ver",
  },
  Popover: { label: "Ajuda", title: "Ajuda", content: "Leia." },
  Dropdown: { label: "Ações", items: actions },
  Tooltip: { label: "Dica", text: "Dica" },
  Stepper: { steps, current: 1 },
  Wizard: { steps },
  Skeleton: {},
  InputNumber: { label: "Quantidade" },
  Select: { label: "Tipo", options },
  Divider: {},
  ScrollArea: { children: ["Exemplo"] },
  ValidationMessage: { message: "Revise os dados" },
  Checkbox: { label: "Aceitar" },
  RadioGroup: { legend: "Tipo", options },
  EmptyState: { title: "Sem dados", description: "Sem resultados" },
  FileUpload: { label: "Arquivo" },
  Accordion: { items: steps },
  Collapsible: { label: "Detalhes", content: "Mais" },
  Carousel: { items: steps },
  Avatar: { name: "Ana" },
  ImageFigure: { src: poster, alt: "Figura" },
  Progress: { label: "Etapa", value: 33 },
  Breadcrumb: { items: options },
  TextLink: { label: "Acessar", href: "#" },
};

const special: Record<string, string> = {
  Dropdown:
    'const output = document.createElement("output");\nconst menu = UI.Dropdown({label:"Ações", items:[{id:"open",label:"Abrir"}], onSelect: item => {output.textContent = item.label;}});\ndocument.body.append(menu.element ?? menu, output);',
  Dialog:
    'const dialog = UI.Dialog({ title: "Confirmar" });\ndocument.body.append(dialog.element);\ndialog.element.showModal();',
  ToastHost:
    'const toast = UI.ToastHost();\ntoast.show({ title: "Pronto", text: "Dados salvos." });',
  WLPanel: 'document.body.append(UI.element("wl-panel", { title: "Painel" }));',
  WLTimeField:
    'document.body.append(UI.element("wl-time-field", { label: "Hora", value: "12:00" }));',
  WLAsyncMultiselect:
    'document.body.append(UI.element("wl-async-multiselect", { label: "Tecnologias" }));',
  ContextMenu:
    'const target = UI.Button({label:"Opções"});\ndocument.body.append(target);\nUI.ContextMenu({target, label:"Mais", items:[{id:"open",label:"Abrir"}],onSelect:()=>{target.textContent="Aberto";}});',
  Scrollbar:
    'const area = UI.Scrollbar({children:["Conteúdo"]});\ndocument.body.append(area.element ?? area);',
};
export const nativeNames = Object.keys({ ...examples, ...special }).sort();
const aliases: Record<string, string> = {
  ButtonLink: "TextLink",
  NumberField: "InputNumber",
  TextField: "Input",
  Modal: "Dialog",
  Toast: "ToastHost",
  TimeField: "WLTimeField",
  Multiselect: "WLAsyncMultiselect",
};
export function nativeFor(name: string) {
  return nativeNames.includes(name) ? name : aliases[name];
}
export function nativeCode(name: string) {
  const params = JSON.stringify(examples[name], null, 2);
  const body =
    special[name] ??
    "const control = UI." +
      name +
      "(" +
      params +
      ");\ndocument.body.append(control.element ?? control);";
  return (
    'import * as UI from "@will-labs/ui";\nimport "@will-labs/tokens/semantic.css";\nimport "@will-labs/ui/styles.css";\n\n' +
    body
  );
}
