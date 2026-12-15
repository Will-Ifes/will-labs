import {
  poster,
  options,
  actions,
  examples,
} from "../../apps/site/src/features/catalog/native-examples";
import catalogue from "../../apps/site/src/features/catalog/catalog-map.json";
import React from "react";
import { createRoot } from "react-dom/client";
import * as ReactUI from "@will-labs/ui-react";
import * as UI from "@will-labs/ui";
import "@will-labs/tokens/semantic.css";
import "@will-labs/ui/styles.css";
import "@will-labs/ui-react/styles.css";

const [palette, theme] = localStorage
  .getItem("wl-react-theme-choice")
  .split("-");
Object.assign(document.documentElement.dataset, { theme, palette });
const samples =
  "ActionMenu DataTable ExperienceLayout CinematicMedia RotatingText FormGrid FieldLabel ValidationMessage SegmentedControl SelectControl CartesianChart Pagination LoadingState ScheduleCalendar";
const covered = new Set(
  [...Object.values(catalogue), samples].join(" ").split(" "),
);
const unknown = Object.keys(ReactUI).filter(
  (key) =>
    /^[A-Z]/.test(key) && key !== "SEARCH_DEBOUNCE_MS" && !covered.has(key),
);
if (unknown.length) throw Error("React sem cenários " + unknown);
createRoot(document.getElementById("react")).render(
  <>
    <ReactUI.ExperienceLayout
      contained
      brand="Exemplos"
      eyebrow="Acesso"
      title="Conta"
      description="Entre para continuar"
      visual={<ReactUI.CinematicMedia poster={poster} label="Ilustração" />}
    >
      <ReactUI.RotatingText items={["Boas-vindas"]} />
    </ReactUI.ExperienceLayout>
    <ReactUI.FormGrid>
      <ReactUI.FieldLabel htmlFor="mode">Modo</ReactUI.FieldLabel>
      <ReactUI.SelectControl id="mode">
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </ReactUI.SelectControl>
      <ReactUI.ValidationMessage error="Revise o campo." />
    </ReactUI.FormGrid>
    <ReactUI.SegmentedControl
      label="Período"
      options={options}
      value="a"
      onChange={() => {}}
    />
    <ReactUI.CartesianChart
      kind="bar"
      label="Valores"
      data={[{ id: "day", label: "Hoje", values: { total: 10 } }]}
      series={[{ key: "total", label: "Total" }]}
    />
    <ReactUI.ActionMenu label="Opções" items={actions} />
    <ReactUI.DataTable
      label="Lista"
      columns={["Nome", "Valor"]}
      rows={[{ id: "id", cells: ["A", "10"], search: ["A", "10"] }]}
    />
    <ReactUI.Pagination
      page={1}
      pages={2}
      count={30}
      pageSize={20}
      onPageChange={() => {}}
      onPageSizeChange={() => {}}
    />
    <ReactUI.ScheduleCalendar
      label="Agenda"
      date="2026-06-15"
      today="2026-06-15"
      view="week"
      events={[{ id: "a", date: "2026-06-15", title: "Recepção" }]}
      onDateChange={() => {}}
      onViewChange={() => {}}
      onDaySelect={() => {}}
      onEventSelect={() => {}}
    />
    <ReactUI.LoadingState label="Buscando" />
  </>,
);

const native = document.getElementById("native");
for (const [key, props] of Object.entries(examples)) {
  const control = Reflect.get(UI, key)(props);
  native.append(control.element || control);
}
const menuTarget = UI.Button({ label: "Menu de contexto" });
native.append(
  menuTarget,
  UI.element("wl-panel", { title: "Painel" }),
  UI.element("wl-time-field", { label: "Hora", value: "12:00" }),
  UI.element("wl-async-multiselect", { label: "Tecnologias" }),
);
UI.ContextMenu({ target: menuTarget, label: "Mais", items: actions });
const dialog = UI.Dialog({ title: "Confirmar" });
native.append(dialog.element);
const toast = UI.ToastHost();
const special = [
  "ContextMenu",
  "WLPanel",
  "WLTimeField",
  "WLAsyncMultiselect",
  "Dialog",
  "ToastHost",
  "Scrollbar",
];
const missing = Object.keys(UI).filter(
  (key) =>
    /^[A-Z]/.test(key) &&
    !Object.hasOwn(examples, key) &&
    !special.includes(key),
);
if (missing.length) throw Error("JS sem cenários " + missing);
window.showFeedback = () =>
  toast.show({ title: "Pronto", text: "Dados salvos." });
window.showDialog = () => dialog.element.showModal();
document.body.dataset.ready = Object.keys(catalogue).join(" ");
