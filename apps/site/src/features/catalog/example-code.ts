import { fixed, controls } from "./samples";
export type Values = Record<string, string | boolean | number>;
export const initial: Record<string, Values> = {
  ...controls,
  Button: {
    variant: "primary",
    size: "medium",
    loading: false,
    loadingLabel: "Salvando…",
    disabled: false,
    children: "Salvar",
  },
  TextField: { label: "Projeto", help: "Use um nome curto", disabled: false },
  Select: {
    label: "Categoria",
    searchable: true,
    clearable: true,
    disabled: false,
  },
  Multiselect: {
    label: "Categorias",
    searchable: true,
    clearable: true,
    disabled: false,
  },
  Banner: {
    title: "Alterações salvas",
    kind: "success",
    children: "Você pode continuar.",
  },
  Avatar: { name: "Ana Reis", size: "medium" },
  Progress: { label: "Progresso", value: 50 },
  Tag: { children: "Exemplo" },
  NotificationBadge: { count: 13, max: 99, children: "Avisos" },
};
export const options = [
  { value: "a", label: "Design" },
  { value: "b", label: "Produto" },
];

export function exampleCode(name: string, v: Values) {
  const data: Record<string, unknown> = { ...fixed[name], ...v };
  const states: string[] = [];
  const attr: Record<string, string> = {};
  const extras: string[] = [];
  const hook = (key: string, startValue: unknown, event: string) => {
    const setter = "set" + key[0]?.toUpperCase() + key.slice(1);
    states.push(
      "const [" +
        key +
        ", " +
        setter +
        "] = useState<ComponentProps<typeof " +
        name +
        ">[" +
        JSON.stringify(key) +
        "]>(" +
        JSON.stringify(startValue) +
        ");",
    );
    attr[key] = key;
    if (event) attr[event] = setter;
  };
  if (name === "Select" || name === "Multiselect") {
    data["options"] =
      name === "Select"
        ? options
        : options.map((o) => ({ id: o.value, label: o.label }));
    hook("value", name === "Select" ? "" : [], "onChange");
  }
  if (
    ["DateField", "TimeField", "SegmentedControl", "NumberField"].includes(name)
  )
    hook(
      "value",
      v["value"],
      name === "NumberField" ? "onValueChange" : "onChange",
    );
  if (name === "TableColumnPicker") hook("hidden", [], "onChange");
  if (name === "Switch") hook("checked", v["checked"], "onCheckedChange");
  if (name === "Pagination") {
    hook("page", v["page"], "onPageChange");
    hook("pageSize", v["pageSize"], "");
    attr["pages"] = "Math.ceil(" + v["count"] + " / pageSize)";
    attr["onPageSizeChange"] = "size => { setPageSize(size); setPage(1); }";
  }
  if (name === "ScheduleCalendar") {
    hook("date", data["date"], "onDateChange");
    hook("view", data["view"], "onViewChange");
    attr["onDaySelect"] = "day => setDate(day)";
    attr["onEventSelect"] = "id => setMessage('Evento ' + id)";
  }
  if (
    ["Modal", "Drawer", "FloatingLayer", "Toast", "FloatingPanel"].includes(
      name,
    )
  ) {
    states.push(
      "const [open, setOpen] = useState(" + Boolean(v["open"]) + ");",
    );
    attr["onClose"] = "() => setOpen(false)";
    if (name !== "FloatingPanel") attr["open"] = "open";
    if (name === "FloatingLayer") {
      states.push("const anchorRef = useRef<HTMLButtonElement>(null);");
      attr["anchorRef"] = "anchorRef";
    }
    extras.push(
      '<button type="button" ' +
        (name === "FloatingLayer" ? "ref={anchorRef} " : "") +
        "onClick={() => setOpen(true)}>Abrir</button>",
    );
  }
  if (name === "ActionMenu")
    attr["items"] =
      '[{id:"open",label:"Abrir",onSelect:()=>setMessage("Aberto")}]';
  if (name === "FileUpload")
    attr["onChange"] = 'file => setMessage(file?.name ?? "Nenhum arquivo")';
  if (name === "Dropdown" || name === "ContextMenu")
    attr["onSelect"] = "item => setMessage(item.label)";
  if (name === "Wizard")
    attr["onComplete"] = '() => setMessage("Etapas concluídas")';
  if (name === "Button" || name === "IconButton")
    attr["onClick"] = '() => setMessage("Ação escolhida")';
  const feedback = Object.values(attr).some((x) => x.includes("setMessage"));
  if (feedback) states.push('const [message, setMessage] = useState("");');
  const attrs = Object.entries({ ...data, ...attr })
    .filter(([k]) => k !== "children")
    .map(
      ([k, val]) =>
        "      " + k + "={" + (attr[k] ?? JSON.stringify(val)) + "}",
    );
  const imports = ["useState", "useRef", "ComponentProps"]
    .filter((x) => states.some((line) => line.includes(x)))
    .map((x) => (x === "ComponentProps" ? "type " + x : x));
  const child =
    name === "SelectControl"
      ? "<option>Design</option><option>Produto</option>"
      : v["children"] !== undefined
        ? "{" + JSON.stringify(v["children"]) + "}"
        : "";
  const jsx =
    "<" +
    name +
    "\n" +
    attrs.join("\n") +
    (child ? ">" + child + "</" + name + ">" : " />");
  return [
    ...(imports.length
      ? ["import { " + imports.join(", ") + ' } from "react";']
      : []),
    "import { " + name + ' } from "@will-labs/ui-react";',
    "",
    "export function Example() {",
    ...states.map((x) => "  " + x),
    "  return (<>",
    ...extras.map((x) => "    " + x),
    "    " + (name === "FloatingPanel" ? "{open && " + jsx + "}" : jsx),
    ...(feedback ? ["    <output>{message}</output>"] : []),
    "  </>);",
    "}",
  ].join("\n");
}
