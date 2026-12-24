import { Skeleton } from "./feedback";
import {
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useScrollbars } from "./useScrollbars";
import { ActionMenu, type ActionMenuItem } from "./ActionMenu";
import { SEARCH_DEBOUNCE_MS } from "./selectors";
import { Button } from "./Button";
import { TableCell } from "./TableCell";
import { Drawer, type DialogMobilePlacement } from "./overlays";
import {
  isRequiredColumn,
  TableColumnPicker,
  type TableColumnSettings,
} from "./TableColumnPicker";
import { DialogContentContext } from "./dialog-context";

export type DataRow = {
  id: string;
  cells: ReactNode[];
  search: string[];
  actions?: ActionMenuItem[];
  details?: ReactNode;
  footer?: ReactNode;
};
const COLUMN_REM = { min: 7.5, max: 11.5, sortAndPadding: 2.9 };
const letterWidth = (letter: string) =>
  /[iíjlrtf\s/.,·-]/.test(letter)
    ? 0.3
    : /[A-ZÀ-Þmw]/.test(letter)
      ? 0.8
      : 0.56;
// The title sets the width, so sorting or paging never moves the columns.
const columnWidth = (title: string) => {
  const text = [...title].reduce(
    (total, letter) => total + letterWidth(letter),
    0,
  );
  return Math.min(
    COLUMN_REM.max,
    Math.max(COLUMN_REM.min, COLUMN_REM.sortAndPadding + text),
  );
};

export function DataTable({
  label,
  columns,
  rows,
  columnSettings,
  showColumnPicker = true,
  showPageCount = true,
  scrollbar = "native",
  pendingRows = 0,
  searchEnabled = true,
  mobileLayout = "cards",
  staticColumns = [],
  debounceMs = SEARCH_DEBOUNCE_MS,
  searchSeparator,
  detailsPlacement,
  fill = false,
}: {
  label: string;
  columns: string[];
  rows: DataRow[];
  columnSettings?: TableColumnSettings;
  showColumnPicker?: boolean;
  showPageCount?: boolean;
  scrollbar?: "native" | "thin" | "rounded" | "auto-hide";
  pendingRows?: number;
  searchEnabled?: boolean;
  mobileLayout?: "cards" | "table";
  staticColumns?: readonly string[];
  debounceMs?: number;
  searchSeparator?: string;
  detailsPlacement?: DialogMobilePlacement;
  /** Takes the free height of a flex column instead of the default limit. */
  fill?: boolean;
}) {
  const fields = columns
    .map((name, i) => ({ name, i }))
    .filter(
      ({ name, i }) =>
        isRequiredColumn(name, i, columnSettings?.required) ||
        !columnSettings?.hidden.includes(name),
    );
  const totalWidth = fields.reduce(
    (total, { name }) => total + columnWidth(name),
    0,
  );
  const scrollArea = useRef<HTMLDivElement>(null);
  const inDialog = useContext(DialogContentContext);
  const [rowHeight] = useState(() =>
    typeof document === "undefined"
      ? 56
      : Number.parseFloat(
          getComputedStyle(document.documentElement).getPropertyValue(
            "--wl-data-row-height",
          ),
        ) || 56,
  );
  const [mobile, setMobile] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(max-width: 650px)").matches,
  );
  useEffect(() => {
    const query = window.matchMedia("(max-width: 650px)");
    const update = () => setMobile(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  const showCards = inDialog || (mobile && mobileLayout === "cards");
  useScrollbars(500, scrollArea, !showCards && scrollbar === "auto-hide");
  const [sort, setSort] = useState<{
    column: number;
    descending: boolean;
  } | null>(null);
  if (sort && !fields.some(({ i }) => i === sort.column)) setSort(null);
  const [scroll, setScroll] = useState(0);
  const [viewportHeight, setViewportHeight] = useState(0);
  useEffect(() => {
    const element = scrollArea.current;
    if (showCards || !element || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() =>
      setViewportHeight(element.clientHeight),
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [showCards]);
  const [draft, setDraft] = useState("");
  const [settled, setSettled] = useState("");
  const filter = searchEnabled ? (debounceMs ? settled : draft) : "";
  useEffect(() => {
    if (!debounceMs || !searchEnabled) return;
    const timer = setTimeout(() => {
      setSettled(draft);
      setScroll(0);
    }, debounceMs);
    return () => clearTimeout(timer);
  }, [draft, debounceMs, searchEnabled]);
  const [selected, setSelected] = useState<DataRow | null>(null);
  const [context, setContext] = useState<{
    row: DataRow;
    x: number;
    y: number;
  } | null>(null);
  const trigger = useRef<HTMLElement | null>(null);
  const visible = useMemo(() => {
    const terms = searchSeparator ? filter.split(searchSeparator, 2) : [filter];
    const filtered = !filter
      ? [...rows]
      : rows.filter((row) => {
          const text = row.search.join(" ").toLocaleLowerCase("pt-BR");
          return terms.every((term) =>
            text.includes(term.trim().toLocaleLowerCase("pt-BR")),
          );
        });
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
  }, [rows, sort, filter, searchSeparator]);
  const loading = pendingRows > 0;
  const [wasLoading, setWasLoading] = useState(loading);
  if (loading !== wasLoading) {
    setWasLoading(loading);
    if (loading) {
      setContext(null);
      setSelected(null);
      setScroll(0);
    }
  }
  useEffect(() => {
    if (loading && scrollArea.current) scrollArea.current.scrollTop = 0;
  }, [loading]);
  const placeholders = Array.from(
    { length: Math.min(pendingRows, showCards ? 4 : 12) },
    (_, i) => i,
  );
  const virtual = !showCards && visible.length > 50;
  const start = virtual ? Math.max(0, Math.floor(scroll / rowHeight) - 5) : 0;
  const end = virtual
    ? Math.min(
        visible.length,
        start + Math.max(18, Math.ceil(viewportHeight / rowHeight) + 10),
      )
    : visible.length;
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
  const picker =
    columnSettings && showColumnPicker && columns.length > 1 && !inDialog ? (
      <TableColumnPicker label={label} columns={columns} {...columnSettings} />
    ) : null;
  return (
    <div
      className="wl-react-data-table"
      data-fill={fill || undefined}
      aria-busy={loading}
    >
      {(searchEnabled || showPageCount || picker) && (
        <div className="wl-react-table-tools">
          {searchEnabled && (
            <label>
              Filtrar nesta página
              <input
                className="ui-input"
                type="search"
                value={draft}
                onChange={(event) => {
                  setDraft(event.target.value);
                  if (!debounceMs) setScroll(0);
                }}
                placeholder={
                  searchSeparator
                    ? "Buscar dois termos com " + searchSeparator
                    : "Encontrar um registro…"
                }
              />
            </label>
          )}
          {showPageCount && (
            <span>
              {loading ? <Skeleton inline="number" /> : visible.length}{" "}
              {visible.length === 1 ? "registro" : "registros"} nesta página
            </span>
          )}
          {picker}
        </div>
      )}
      {showCards ? (
        <section className="wl-react-data-cards" aria-label={label}>
          {placeholders.map((i) => (
            <article key={i} className="wl-react-data-card" aria-hidden="true">
              <header>
                <div className="wl-react-card-title">
                  <Skeleton inline="text" />
                </div>
                <Skeleton inline="icon" />
              </header>
              <dl>
                {fields.slice(1).map(({ name: column, i: j }) => (
                  <div key={j}>
                    <dt>{column}</dt>
                    <dd>
                      <Skeleton inline="text" />
                    </dd>
                  </div>
                ))}
              </dl>
              <button
                type="button"
                disabled
                className="ui-button ui-button--outline"
              >
                Ver detalhes
              </button>
            </article>
          ))}
          {!loading &&
            visible.map((row) => (
              <article className="wl-react-data-card" key={row.id}>
                <header>
                  <div className="wl-react-card-title">{row.cells[0]}</div>
                  <ActionMenu
                    label={`Ações de ${row.search[0] || label}`}
                    items={actions(row)}
                  />
                </header>
                <dl>
                  {fields.slice(1).map(({ name: column, i: index }) => (
                    <div key={index}>
                      <dt>{column}</dt>
                      <dd>{row.cells[index] ?? "Não informado"}</dd>
                    </div>
                  ))}
                </dl>
                <button
                  type="button"
                  className="ui-button ui-button--outline wl-react-card-open"
                  onClick={() => open(row)}
                >
                  Ver detalhes
                </button>
              </article>
            ))}
        </section>
      ) : (
        <div className="wl-react-table-frame">
          <div
            ref={scrollArea}
            className="wl-react-data-scroll"
            data-wl-scrollbar={scrollbar === "native" ? undefined : scrollbar}
            onScroll={(event) => setScroll(event.currentTarget.scrollTop)}
          >
            <table
              aria-label={label}
              style={{
                minInlineSize: `calc(${totalWidth.toFixed(2)}rem + var(--wl-table-action-width))`,
              }}
              aria-rowcount={loading ? -1 : visible.length + 1}
            >
              <colgroup>
                {fields.map(({ name, i }) => (
                  <col
                    key={i}
                    style={{
                      width: `${(columnWidth(name) / totalWidth) * 100}%`,
                    }}
                  />
                ))}
                <col className="wl-react-action-width" />
              </colgroup>
              <thead>
                <tr>
                  {fields.map(({ name: column, i: index }) =>
                    staticColumns.includes(column) ? (
                      <th key={index} scope="col">
                        {column}
                      </th>
                    ) : (
                      <th
                        key={index}
                        scope="col"
                        aria-label={column}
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
                          title={column + " · Ordenar nesta página"}
                          onClick={() =>
                            setSort({
                              column: index,
                              descending:
                                sort?.column === index
                                  ? !sort.descending
                                  : false,
                            })
                          }
                        >
                          <span>{column}</span>
                          <svg
                            className="wl-react-sort-icon"
                            aria-hidden="true"
                            width="18"
                            height="18"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            {sort?.column === index ? (
                              <path
                                d={
                                  sort.descending
                                    ? "M12 4v16m-6-6 6 6 6-6"
                                    : "M12 20V4m-6 6 6-6 6 6"
                                }
                              />
                            ) : (
                              <>
                                <path d="M8 20V4m-4 4 4-4 4 4" />
                                <path d="M16 4v16m-4-4 4 4 4-4" />
                              </>
                            )}
                          </svg>
                        </button>
                      </th>
                    ),
                  )}
                  <th scope="col" className="wl-react-actions-column">
                    Ações
                  </th>
                </tr>
              </thead>
              <tbody>
                {placeholders.map((i) => (
                  <tr
                    key={i}
                    aria-hidden="true"
                    data-virtual={pendingRows > 50}
                  >
                    {fields.map(({ name: column, i: j }) => (
                      <td key={j}>
                        <div className="wl-react-cell-content">
                          <Skeleton
                            inline={
                              staticColumns.includes(column) ? "icon" : "text"
                            }
                          />
                        </div>
                      </td>
                    ))}
                    <td className="wl-react-actions-column">
                      <span className="wl-react-pending-action">
                        <Skeleton inline="icon" />
                      </span>
                    </td>
                  </tr>
                ))}
                {!loading && start > 0 && (
                  <tr aria-hidden="true">
                    <td
                      aria-label="Espaço de linhas virtualizadas"
                      colSpan={fields.length + 1}
                      style={{ height: start * rowHeight, padding: 0 }}
                    />
                  </tr>
                )}
                {!loading &&
                  visible.slice(start, end).map((row, index) => (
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
                          const rect =
                            event.currentTarget.getBoundingClientRect();
                          setContext({
                            row,
                            x: rect.left + 16,
                            y: rect.top + 16,
                          });
                        }
                      }}
                      onContextMenu={(event) => {
                        event.preventDefault();
                        setContext({ row, x: event.clientX, y: event.clientY });
                      }}
                    >
                      {fields.map(({ i }) => (
                        <td key={i}>
                          <TableCell>{row.cells[i]}</TableCell>
                        </td>
                      ))}
                      <td className="wl-react-actions-column">
                        <ActionMenu
                          label={`Ações de ${row.search[0] || label}`}
                          items={actions(row)}
                        />
                      </td>
                    </tr>
                  ))}
                {!loading && end < visible.length && (
                  <tr aria-hidden="true">
                    <td
                      aria-label="Espaço de linhas virtualizadas"
                      colSpan={fields.length + 1}
                      style={{
                        height: (visible.length - end) * rowHeight,
                        padding: 0,
                      }}
                    />
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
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
        {...(detailsPlacement ? { mobilePlacement: detailsPlacement } : {})}
        footer={
          selected?.footer || selected?.actions?.length ? (
            <div className="wl-react-detail-actions">
              {selected.footer}
              {selected.actions?.map((action) => (
                <Button
                  variant="outline"
                  key={action.id}
                  disabled={action.disabled}
                  onClick={action.onSelect}
                >
                  {action.label}
                </Button>
              ))}
            </div>
          ) : (
            <Button variant="outline" onClick={() => setSelected(null)}>
              Voltar à tabela
            </Button>
          )
        }
      >
        {selected && selected.search[0] && <h3>{selected.search[0]}</h3>}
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
