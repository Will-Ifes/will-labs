import { useMemo, useRef, useState, type ReactNode } from "react";
import { ActionMenu, type ActionMenuItem } from "./ActionMenu";
import { Drawer } from "./overlays";

export type DataRow = {
  id: string;
  cells: ReactNode[];
  search: string[];
  actions?: ActionMenuItem[];
  details?: ReactNode;
};
export function DataTable({
  label,
  columns,
  rows,
}: {
  label: string;
  columns: string[];
  rows: DataRow[];
}) {
  const [sort, setSort] = useState<{
    column: number;
    descending: boolean;
  } | null>(null);
  const [filter, setFilter] = useState("");
  const [selected, setSelected] = useState<DataRow | null>(null);
  const [context, setContext] = useState<{
    row: DataRow;
    x: number;
    y: number;
  } | null>(null);
  const [scroll, setScroll] = useState(0);
  const trigger = useRef<HTMLElement | null>(null);
  const visible = useMemo(() => {
    const filtered = rows.filter((row) =>
      row.search
        .join(" ")
        .toLocaleLowerCase("pt-BR")
        .includes(filter.toLocaleLowerCase("pt-BR")),
    );
    if (sort)
      filtered.sort(
        (a, b) =>
          (a.search[sort.column] ?? "").localeCompare(
            b.search[sort.column] ?? "",
            "pt-BR",
            { numeric: true },
          ) * (sort.descending ? -1 : 1),
      );
    return filtered;
  }, [rows, sort, filter]);
  const virtual = visible.length > 50;
  const start = virtual ? Math.max(0, Math.floor(scroll / 80) - 5) : 0;
  const end = virtual ? Math.min(visible.length, start + 18) : visible.length;
  const open = (row: DataRow) => {
    trigger.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    setSelected(row);
  };
  const actions = (row: DataRow): ActionMenuItem[] => [
    { id: "details", label: "Ver detalhes", onSelect: () => open(row) },
    ...(row.actions ?? []),
  ];
  return (
    <div className="wl-react-data-table">
      <div className="wl-react-table-tools">
        <label>
          Filtrar nesta página
          <input
            type="search"
            value={filter}
            onChange={(event) => {
              setFilter(event.target.value);
              setScroll(0);
            }}
            placeholder="Encontrar um registro…"
          />
        </label>
        <span>{visible.length} registros nesta página</span>
      </div>
      <div
        className="wl-react-data-scroll"
        onScroll={(event) => setScroll(event.currentTarget.scrollTop)}
      >
        <table aria-label={label} aria-rowcount={visible.length + 1}>
          <thead>
            <tr>
              {columns.map((column, index) => (
                <th
                  key={index}
                  scope="col"
                  aria-sort={
                    sort?.column === index
                      ? sort.descending
                        ? "descending"
                        : "ascending"
                      : "none"
                  }
                >
                  <button
                    type="button"
                    title="Ordenar nesta página"
                    onClick={() =>
                      setSort({
                        column: index,
                        descending:
                          sort?.column === index ? !sort.descending : false,
                      })
                    }
                  >
                    {column}
                    <span aria-hidden="true">
                      {sort?.column === index
                        ? sort.descending
                          ? " ↓"
                          : " ↑"
                        : " ↕"}
                    </span>
                  </button>
                </th>
              ))}
              <th scope="col">Ações</th>
            </tr>
          </thead>
          <tbody>
            {start > 0 && (
              <tr aria-hidden="true">
                <td
                  aria-label="Espaço de linhas virtualizadas"
                  colSpan={columns.length + 1}
                  style={{ height: start * 80, padding: 0 }}
                />
              </tr>
            )}
            {visible.slice(start, end).map((row, index) => (
              <tr
                key={row.id}
                aria-rowindex={start + index + 2}
                tabIndex={0}
                data-virtual={virtual}
                onClick={(event) => {
                  if (
                    !(event.target as HTMLElement).closest(
                      "a,button,input,select,textarea,summary",
                    )
                  )
                    open(row);
                }}
                onKeyDown={(event) => {
                  if (event.target !== event.currentTarget) return;
                  if (event.key === "Enter") open(row);
                  if (event.shiftKey && event.key === "F10") {
                    event.preventDefault();
                    const rect = event.currentTarget.getBoundingClientRect();
                    setContext({ row, x: rect.left + 16, y: rect.top + 16 });
                  }
                }}
                onContextMenu={(event) => {
                  event.preventDefault();
                  setContext({ row, x: event.clientX, y: event.clientY });
                }}
              >
                {row.cells.map((cell, i) => (
                  <td key={i}>
                    <div className="wl-react-cell-content">{cell}</div>
                  </td>
                ))}
                <td>
                  <ActionMenu
                    label={`Ações de ${row.search[0] || label}`}
                    items={actions(row)}
                  />
                </td>
              </tr>
            ))}
            {end < visible.length && (
              <tr aria-hidden="true">
                <td
                  aria-label="Espaço de linhas virtualizadas"
                  colSpan={columns.length + 1}
                  style={{ height: (visible.length - end) * 80, padding: 0 }}
                />
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {context && (
        <ActionMenu
          label="Ações do registro"
          items={actions(context.row)}
          point={context}
          onClose={() => setContext(null)}
        />
      )}
      <Drawer
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={`Detalhes · ${label}`}
        triggerRef={trigger}
      >
        {selected &&
          (selected.details ?? (
            <dl className="wl-react-record-details">
              {columns.map((column, index) => (
                <div key={index}>
                  <dt>{column}</dt>
                  <dd>{selected.cells[index] ?? "Não informado"}</dd>
                </div>
              ))}
            </dl>
          ))}
      </Drawer>
    </div>
  );
}
