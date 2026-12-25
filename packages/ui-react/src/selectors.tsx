import {
  useEffect,
  useEffectEvent,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type RefObject,
} from "react";
import { Button } from "./Button";
import { IconButton } from "./IconButton";
import { FloatingLayer } from "./floating";
import { MISSING_OPTION, holdFirstInvalid } from "./invalid-choice";
import { FieldLabel, ValidationMessage } from "./validation";

const EMPTY_SELECT_OPTIONS: SelectOption[] = [];
export const SEARCH_DEBOUNCE_MS = 300;

type PendingLoad = { timer: number; controller: AbortController };
function cancelPendingLoad(pending: RefObject<PendingLoad | null>) {
  if (!pending.current) return;
  window.clearTimeout(pending.current.timer);
  pending.current.controller.abort();
  pending.current = null;
}
const EMPTY_MULTI_OPTIONS: MultiOption[] = [];

export type SelectOption = {
  value: string;
  label: string;
  selectedLabel?: string;
  avatar?: string;
  disabled?: boolean;
  reason?: string;
};
export type SelectLoader = (args: {
  query: string;
  signal: AbortSignal;
}) => Promise<SelectOption[]>;
type SelectionFeatures = {
  searchable?: boolean;
  clearable?: boolean;
};

function ClearSelection({
  label,
  onClear,
}: {
  label: string;
  onClear: () => void;
}) {
  return (
    <IconButton
      size="small"
      className="wl-clear-selection"
      aria-label={`Limpar ${label}`}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClear}
    />
  );
}

export function Select({
  label,
  options = EMPTY_SELECT_OPTIONS,
  loadOptions,
  debounceMs = SEARCH_DEBOUNCE_MS,
  value,
  onChange,
  placeholder = "Selecione",
  size = "medium",
  disabled = false,
  help,
  error: givenError,
  searchMode,
  searchable = searchMode === "inline" || Boolean(loadOptions),
  name,
  required = false,
  showRequired = required,
  clearable = false,
}: {
  label: string;
  options?: SelectOption[];
  loadOptions?: SelectLoader;
  debounceMs?: number;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  size?: "small" | "medium" | "large";
  disabled?: boolean;
  help?: string | undefined;
  error?: string | undefined;
  searchMode?: "panel" | "inline";
  name?: string;
  required?: boolean;
  showRequired?: boolean;
} & SelectionFeatures) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [loaded, setLoaded] = useState<SelectOption[]>([]);
  const [chosen, setChosen] = useState<SelectOption | null>(null);
  const [busy, setBusy] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [missing, setMissing] = useState(false);
  const error =
    givenError ?? (missing && required && !value ? MISSING_OPTION : undefined);
  const [activeIndex, setActiveIndex] = useState(-1);
  const pendingLoad = useRef<PendingLoad | null>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  const inlineInput = useRef<HTMLInputElement>(null);
  const optionRefs = useRef<Array<HTMLDivElement | null>>([]);
  const id = useId();
  const inline = searchable;
  const canClear = clearable && !!value && !disabled;
  const source = loadOptions
    ? busy
      ? EMPTY_SELECT_OPTIONS
      : loaded
    : inline
      ? options.filter((item) =>
          item.label.toLocaleLowerCase().includes(query.toLocaleLowerCase()),
        )
      : options;
  const items = source;
  const hintAnchor = useRef<HTMLDivElement | null>(null);
  const [hint, setHint] = useState<SelectOption | null>(null);
  function explain(item: SelectOption, node: HTMLDivElement) {
    hintAnchor.current = node;
    setHint(item.disabled && item.reason ? item : null);
  }
  const matchingOptions = inline
    ? [chosen, ...loaded, ...options]
    : [...options, ...loaded, chosen];
  const selected =
    inline && !value
      ? undefined
      : matchingOptions.find((item) => item?.value === value);
  useEffect(() => () => cancelPendingLoad(pendingLoad), []);
  useLayoutEffect(() => {
    if (!inline) return;
    inlineInput.current?.setCustomValidity(
      required && !value ? MISSING_OPTION : "",
    );
  }, [inline, required, value]);
  useEffect(() => {
    if (open && inline && activeIndex >= 0)
      optionRefs.current[activeIndex]?.scrollIntoView?.({ block: "nearest" });
  }, [activeIndex, inline, open]);
  const requestOptions = (term: string) => {
    if (!loadOptions) return;
    cancelPendingLoad(pendingLoad);
    const controller = new AbortController();
    setBusy(true);
    setLoadError(false);
    const timer = window.setTimeout(
      () => {
        loadOptions({ query: term, signal: controller.signal })
          .then((result) => {
            if (controller.signal.aborted) return;
            if (!Array.isArray(result)) throw new Error("Invalid response");
            setLoaded(result);
          })
          .catch(() => {
            if (controller.signal.aborted) return;
            setLoaded([]);
            setLoadError(true);
          })
          .finally(() => {
            if (!controller.signal.aborted) setBusy(false);
          });
      },
      term ? debounceMs : 0,
    );
    pendingLoad.current = { timer, controller };
  };
  const close = (focus: boolean) => {
    cancelPendingLoad(pendingLoad);
    setHint(null);
    setOpen(false);
    if (focus)
      (inline ? inlineInput.current : trigger.current)?.focus({
        preventScroll: true,
      });
  };
  const focusInitialOption = useEffectEvent(() => {
    if (inline) return;

    optionRefs.current[
      Math.max(
        0,
        items.findIndex((item) => item.value === value),
      )
    ]?.focus();
  });
  // Focus only on open, right after commit; a rAF delay stole focus back.
  useEffect(() => {
    if (open && !busy) focusInitialOption();
  }, [open, busy]);
  const show = (term = "") => {
    if (!disabled) {
      setQuery(term);
      setActiveIndex(-1);
      setOpen(true);
      requestOptions(term);
    }
  };
  const choose = (item: SelectOption) => {
    if (item.disabled) return;
    setChosen(item);
    onChange(item.value);
    close(true);
  };
  const move = (event: KeyboardEvent<HTMLElement>) => {
    if (
      !["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key) ||
      !items.length
    )
      return;
    event.preventDefault();
    const index = optionRefs.current.indexOf(
      document.activeElement as HTMLDivElement,
    );
    const next =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? items.length - 1
          : event.key === "ArrowDown"
            ? (index + 1) % items.length
            : (index - 1 + items.length) % items.length;
    const node = optionRefs.current[next];
    if (node && items[next]) {
      node.focus();
      explain(items[next], node);
    }
  };
  return (
    <div className="ui-field wl-react-select">
      <FieldLabel
        id={`${id}-label`}
        {...(inline ? { htmlFor: id } : {})}
        required={showRequired}
      >
        {label}
      </FieldLabel>
      {name && (
        <input type="hidden" name={name} value={value} disabled={disabled} />
      )}
      <div
        className="wl-selection-control"
        data-clearable={canClear || undefined}
      >
        {inline ? (
          <input
            ref={inlineInput}
            id={id}
            type="text"
            className={`ui-input ui-input--${size}`}
            role="combobox"
            autoComplete="off"
            disabled={disabled}
            required={required && !value}
            aria-required={required || undefined}
            aria-autocomplete="list"
            aria-expanded={open}
            aria-controls={open ? `${id}-list` : undefined}
            aria-activedescendant={
              open && items[activeIndex]
                ? `${id}-option-${activeIndex}`
                : undefined
            }
            aria-invalid={error ? true : undefined}
            aria-describedby={error || help ? `${id}-message` : undefined}
            placeholder={open ? (selected?.label ?? placeholder) : placeholder}
            value={open ? query : (selected?.label ?? "")}
            onFocus={(event) => event.currentTarget.select()}
            onInvalid={(event) => {
              event.preventDefault();
              setMissing(true);
              if (holdFirstInvalid(event.currentTarget))
                event.currentTarget.focus();
            }}
            onClick={() => {
              if (!open) show();
            }}
            onCompositionEnd={(event) => show(event.currentTarget.value)}
            onChange={(event) => {
              if ((event.nativeEvent as InputEvent).isComposing) {
                cancelPendingLoad(pendingLoad);
                setOpen(true);
                setQuery(event.currentTarget.value);
              } else show(event.currentTarget.value);
            }}
            onBlur={(event) => {
              if (
                !document
                  .getElementById(`${id}-popup`)
                  ?.contains(event.relatedTarget)
              )
                close(false);
            }}
            onKeyDown={(event) => {
              if (event.nativeEvent.isComposing) return;
              if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                event.preventDefault();
                if (!open) show();
                else if (items.length) {
                  const step = event.key === "ArrowDown" ? 1 : -1;
                  const next =
                    activeIndex < 0
                      ? step === 1
                        ? 0
                        : items.length - 1
                      : (activeIndex + step + items.length) % items.length;
                  setActiveIndex(next);
                }
              } else if (event.key === "Enter" && open) {
                event.preventDefault();
                const item = items[activeIndex];
                if (item) choose(item);
                else if (loadError) requestOptions(query);
              } else if (event.key === "Tab" && open) {
                close(false);
              }
            }}
          />
        ) : (
          <Button
            ref={trigger}
            variant="outline"
            size={size}
            className="wl-react-select-trigger"
            disabled={disabled}
            aria-labelledby={`${id}-label ${id}-current`}
            aria-expanded={open}
            aria-haspopup="listbox"
            aria-controls={open ? `${id}-list` : undefined}
            aria-invalid={error ? true : undefined}
            aria-describedby={error || help ? `${id}-message` : undefined}
            onClick={() => (open ? close(true) : show())}
            onKeyDown={(event) => {
              if (["ArrowDown", "ArrowUp", " "].includes(event.key)) {
                event.preventDefault();
                show();
              }
            }}
          >
            <span
              id={`${id}-current`}
              data-placeholder={selected ? undefined : ""}
              title={selected?.selectedLabel ?? selected?.label}
            >
              {selected ? (
                <>
                  {selected.avatar && (
                    <span className="wl-react-avatar" aria-hidden="true">
                      {selected.avatar}
                    </span>
                  )}
                  {selected.selectedLabel ?? selected.label}
                </>
              ) : (
                placeholder
              )}
            </span>
            <svg
              className="wl-react-select-chevron"
              aria-hidden="true"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </Button>
        )}
        {canClear && (
          <ClearSelection
            label={label}
            onClear={() => {
              setChosen(null);
              onChange("");
              close(true);
            }}
          />
        )}
      </div>
      <ValidationMessage id={`${id}-message`} error={error} help={help} />
      <FloatingLayer
        open={open}
        anchorRef={inline ? inlineInput : trigger}
        onClose={close}
        id={inline ? `${id}-popup` : `${id}-list`}
        role={inline ? "group" : "listbox"}
        initialFocus={!inline}
        label={label}
        minWidth
        className="wl-react-select-panel"
      >
        <div
          className="wl-react-option-list"
          id={inline ? `${id}-list` : undefined}
          role={inline ? "listbox" : undefined}
          aria-label={inline ? label : undefined}
          aria-busy={busy}
        >
          {items.map((item, index) => (
            <div
              key={item.value}
              ref={(node) => {
                optionRefs.current[index] = node;
              }}
              role="option"
              id={inline ? `${id}-option-${index}` : undefined}
              tabIndex={-1}
              aria-selected={item.value === value}
              aria-disabled={item.disabled || undefined}
              aria-describedby={hint === item ? id + "-reason" : undefined}
              onPointerEnter={(event) => {
                if (event.pointerType !== "touch")
                  explain(item, event.currentTarget);
              }}
              onPointerLeave={(event) => {
                if (event.pointerType !== "touch") setHint(null);
              }}
              onBlur={() => setHint(null)}
              data-active={inline && index === activeIndex ? "" : undefined}
              className="wl-react-option"
              onMouseDown={
                inline ? (event) => event.preventDefault() : undefined
              }
              onClick={(event) =>
                item.disabled
                  ? explain(item, event.currentTarget)
                  : choose(item)
              }
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  if (item.disabled) explain(item, event.currentTarget);
                  else choose(item);
                } else move(event);
              }}
            >
              {item.avatar && (
                <span className="wl-react-avatar" aria-hidden="true">
                  {item.avatar}
                </span>
              )}
              {item.label}
            </div>
          ))}
        </div>
        {hint?.reason && (
          <FloatingLayer
            key={hint.value}
            open
            anchorRef={hintAnchor}
            onClose={() => setHint(null)}
            id={id + "-reason"}
            role="tooltip"
            label={hint.reason}
            placement="auto"
            align="center"
            className="wl-react-tooltip"
          >
            {hint.reason}
          </FloatingLayer>
        )}
        <p className="wl-react-option-status" role="status">
          {busy
            ? "Carregando opções…"
            : loadError
              ? "Não foi possível carregar as opções."
              : !items.length
                ? "Nenhuma opção encontrada."
                : ""}
        </p>
        {loadError && (
          <Button
            size="small"
            variant="outline"
            tabIndex={inline ? -1 : undefined}
            onMouseDown={inline ? (event) => event.preventDefault() : undefined}
            onClick={() => requestOptions(query)}
          >
            Tentar novamente
          </Button>
        )}
      </FloatingLayer>
    </div>
  );
}

export type MultiOption = { id: string; label: string; avatar?: string };
export type MultiLoader = (args: {
  query: string;
  cursor: string | null;
  limit: number;
  signal: AbortSignal;
}) => Promise<{ items: MultiOption[]; nextCursor: string | null }>;
export function Multiselect({
  label,
  options = EMPTY_MULTI_OPTIONS,
  loadOptions,
  value,
  onChange,
  searchable = Boolean(loadOptions),
  clearable = false,
  pageSize = 8,
  maxVisibleTags,
  maxSelected,
  display = "summary",
  help,
  error,
  disabled = false,
  name,
  form,
}: {
  label: string;
  options?: MultiOption[];
  loadOptions?: MultiLoader;
  value: MultiOption[];
  onChange: (items: MultiOption[]) => void;
  pageSize?: number;
  maxVisibleTags?: number;
  maxSelected?: number;
  display?: "summary" | "tags";
  help?: string | undefined;
  error?: string | undefined;
  disabled?: boolean;
  name?: string;
  form?: string;
} & SelectionFeatures) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [items, setItems] = useState<MultiOption[]>(options);
  const [cursor, setCursor] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [sentinel, setSentinel] = useState<HTMLSpanElement | null>(null);
  const busyRef = useRef(false);
  const requestRef = useRef(0);
  const abortRef = useRef<AbortController | null>(null);
  const searchTimer = useRef(0);
  const trigger = useRef<HTMLButtonElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const id = useId();
  const cancelLoads = () => {
    window.clearTimeout(searchTimer.current);
    abortRef.current?.abort();
    requestRef.current++;
    busyRef.current = false;
  };
  useEffect(
    () => () => {
      window.clearTimeout(searchTimer.current);
      abortRef.current?.abort();
    },
    [],
  );
  const close = (focus: boolean) => {
    cancelLoads();
    setOpen(false);
    setQuery("");
    if (focus)
      (searchable ? search.current : trigger.current)?.focus({
        preventScroll: true,
      });
  };
  const load = async (next: string | null, append: boolean, term = query) => {
    if (!loadOptions || busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    setLoadError(false);
    const controller = new AbortController();
    abortRef.current = controller;
    const version = ++requestRef.current;
    try {
      const result = await loadOptions({
        query: term.trim(),
        cursor: next,
        limit: pageSize,
        signal: controller.signal,
      });
      if (controller.signal.aborted || version !== requestRef.current) return;
      if (!Array.isArray(result.items)) throw new Error("Invalid response");
      setItems((previous) => {
        const known = new Map(
          (append ? previous : []).map((item) => [item.id, item]),
        );
        result.items.forEach((item) => known.set(item.id, item));
        return [...known.values()];
      });
      const nextCursor = result.nextCursor ?? null;
      setCursor(nextCursor);
      setDone(nextCursor === null || nextCursor === next);
    } catch {
      if (!controller.signal.aborted && version === requestRef.current)
        setLoadError(true);
    } finally {
      if (version === requestRef.current) {
        busyRef.current = false;
        setBusy(false);
      }
    }
  };
  useEffect(() => {
    if (!open || !sentinel || cursor === null || done || busy || loadError)
      return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.at(-1)?.isIntersecting) void load(cursor, true);
      },
      { root: sentinel.parentElement, rootMargin: "0px 0px 8px" },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  });

  const restartSearch = (term: string) => {
    if (!loadOptions) return;
    cancelLoads();
    setBusy(true);
    setItems([]);
    setCursor(null);
    setDone(false);
    setLoadError(false);
    searchTimer.current = window.setTimeout(
      () => void load(null, false, term),
      term ? SEARCH_DEBOUNCE_MS : 0,
    );
  };
  const show = (term = "") => {
    setQuery(term);
    setOpen(true);
    restartSearch(term);
  };
  useEffect(() => {
    if (open) search.current?.focus();
  }, [open]);
  const normalize = (text: string) =>
    text
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLocaleLowerCase("pt-BR");
  const visible = loadOptions
    ? items
    : options.filter((item) =>
        normalize(item.label).includes(normalize(query)),
      );
  const uniqueValue = [
    ...new Map(value.map((item) => [item.id, item])).values(),
  ];
  const [firstValue] = uniqueValue;
  const selected = new Set(uniqueValue.map((item) => item.id));
  const visibleTags =
    maxVisibleTags === undefined
      ? uniqueValue
      : uniqueValue.slice(0, Math.max(0, maxVisibleTags));
  const hiddenTags = uniqueValue.length - visibleTags.length;
  const atLimit =
    maxSelected !== undefined && uniqueValue.length >= maxSelected;
  const toggle = (item: MultiOption) => {
    if (disabled || (!selected.has(item.id) && atLimit)) return;
    onChange(
      selected.has(item.id)
        ? uniqueValue.filter((entry) => entry.id !== item.id)
        : [...uniqueValue, item],
    );
  };
  return (
    <div className="ui-field wl-react-multi">
      {name && (
        <select
          hidden
          multiple
          name={name}
          form={form}
          disabled={disabled}
          value={uniqueValue.map((item) => item.id)}
          onChange={() => {}}
        >
          {uniqueValue.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label}
            </option>
          ))}
        </select>
      )}
      <FieldLabel id={`${id}-label`} {...(searchable ? { htmlFor: id } : {})}>
        {label}
      </FieldLabel>
      <div
        className="wl-selection-control"
        data-clearable={
          (clearable && !!uniqueValue.length && !disabled) || undefined
        }
      >
        {searchable ? (
          <input
            id={id}
            ref={search}
            type="text"
            role="combobox"
            autoComplete="off"
            aria-expanded={open}
            aria-haspopup="dialog"
            aria-controls={open ? `${id}-panel` : undefined}
            aria-invalid={error ? true : undefined}
            aria-describedby={`${id}-count${error || help ? ` ${id}-message` : ""}`}
            className="ui-input ui-input--medium"
            disabled={disabled}
            placeholder={
              open
                ? "Buscar opção"
                : `Selecionar ${label.toLocaleLowerCase("pt-BR")}`
            }
            value={
              open ? query : uniqueValue.map((item) => item.label).join(", ")
            }
            onFocus={(event) => event.currentTarget.select()}
            onClick={() => {
              if (!open) show();
            }}
            onCompositionEnd={(event) => show(event.currentTarget.value)}
            onChange={(event) => {
              if ((event.nativeEvent as InputEvent).isComposing) {
                cancelLoads();
                setOpen(true);
                setQuery(event.currentTarget.value);
              } else show(event.currentTarget.value);
            }}
            onKeyDown={(event) => {
              if (event.nativeEvent.isComposing) return;
              if (event.key === "ArrowDown" || event.key === "Enter") {
                event.preventDefault();
                if (!open) show();
                else
                  document
                    .getElementById(`${id}-panel`)
                    ?.querySelector<HTMLElement>("input:enabled,button:enabled")
                    ?.focus();
              } else if (event.key === "Tab" && open) close(false);
            }}
          />
        ) : (
          <Button
            ref={trigger}
            variant="outline"
            disabled={disabled}
            className="wl-react-select-trigger wl-react-multi-trigger"
            aria-labelledby={`${id}-label ${id}-value`}
            aria-expanded={open}
            aria-haspopup="dialog"
            aria-controls={open ? `${id}-panel` : undefined}
            aria-invalid={error ? true : undefined}
            aria-describedby={`${id}-count${error || help ? ` ${id}-message` : ""}`}
            onClick={() => (open ? close(true) : show())}
          >
            <span
              id={`${id}-value`}
              className="wl-react-multi-value"
              data-placeholder={uniqueValue.length ? undefined : ""}
              title={uniqueValue.map((item) => item.label).join(", ")}
            >
              {firstValue ? (
                <>
                  <span className="wl-react-multi-primary">
                    {firstValue.label}
                  </span>
                  {uniqueValue.length > 1 && (
                    <span className="wl-react-multi-more">
                      +{uniqueValue.length - 1}
                    </span>
                  )}
                </>
              ) : (
                `Selecionar ${label.toLocaleLowerCase("pt-BR")}`
              )}
            </span>
            <svg
              viewBox="0 0 20 20"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="m5 7 5 5 5-5" />
            </svg>
          </Button>
        )}
        {clearable && !!uniqueValue.length && !disabled && (
          <ClearSelection
            label={label}
            onClear={() => {
              onChange([]);
              close(true);
            }}
          />
        )}
      </div>
      {display === "tags" && uniqueValue.length > 0 && (
        <div className="wl-react-chips" aria-label="Itens selecionados">
          {visibleTags.map((item) => (
            <span className="wl-react-chip" key={item.id}>
              {item.avatar && (
                <span className="wl-react-avatar" aria-hidden="true">
                  {item.avatar}
                </span>
              )}
              <span className="wl-react-chip-label" title={item.label}>
                {item.label}
              </span>
              <IconButton
                disabled={disabled}
                aria-label={`Remover ${item.label}`}
                icon="×"
                onClick={() => toggle(item)}
              />
            </span>
          ))}
          {hiddenTags > 0 && (
            <span
              className="wl-react-chip wl-react-chip-summary"
              title={uniqueValue
                .slice(visibleTags.length)
                .map((item) => item.label)
                .join(", ")}
            >
              +{hiddenTags} selecionados
            </span>
          )}
        </div>
      )}
      <span className="wl-react-multi-count" id={`${id}-count`} role="status">
        {uniqueValue.length}{" "}
        {uniqueValue.length === 1 ? "selecionado" : "selecionados"}
        {atLimit ? ` · limite de ${maxSelected}` : ""}
      </span>
      <ValidationMessage id={`${id}-message`} error={error} help={help} />
      <FloatingLayer
        open={open}
        anchorRef={searchable ? search : trigger}
        onClose={close}
        id={`${id}-panel`}
        role="dialog"
        label={label}
        initialFocus={!searchable}
        minWidth
        className="wl-react-multi-panel"
      >
        <div
          className="wl-react-multi-list"
          role="group"
          aria-label="Opções disponíveis"
          aria-busy={busy}
        >
          {visible.map((item) => (
            <label key={item.id} className="wl-react-multi-option">
              <input
                type="checkbox"
                checked={selected.has(item.id)}
                disabled={disabled || (atLimit && !selected.has(item.id))}
                onChange={() => toggle(item)}
              />
              {item.avatar && (
                <span className="wl-react-avatar" aria-hidden="true">
                  {item.avatar}
                </span>
              )}
              <span>{item.label}</span>
            </label>
          ))}
          {loadOptions && !done && (
            <span
              ref={setSentinel}
              className="wl-react-multi-sentinel"
              aria-hidden="true"
            />
          )}
        </div>
        <p role="status" className="wl-react-option-status">
          {busy
            ? "Carregando opções…"
            : loadError
              ? "Não foi possível carregar. Suas seleções foram mantidas."
              : visible.length
                ? `${visible.length} opções carregadas${done ? " · fim da lista" : ""}`
                : "Nenhuma opção encontrada."}
        </p>
        <div className="wl-react-multi-actions">
          {loadError && (
            <Button
              size="small"
              variant="outline"
              onClick={() => void load(cursor, cursor !== null)}
            >
              Tentar novamente
            </Button>
          )}
          <Button size="small" variant="text" onClick={() => close(true)}>
            Concluir
          </Button>
        </div>
      </FloatingLayer>
    </div>
  );
}
