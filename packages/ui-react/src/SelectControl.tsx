import {
  Children,
  isValidElement,
  useRef,
  useState,
  type ChangeEvent,
  type ReactNode,
  type SelectHTMLAttributes,
} from "react";
import { MISSING_OPTION, Select } from "./selectors";

// The browser focuses the first invalid field whose event was not canceled, so
// the ones after this list are canceled too while the form is being checked.
function holdFirstInvalid(field: HTMLSelectElement) {
  const { form } = field;
  if (!form) return true;
  const first = Array.from(form.elements).find(
    (element) =>
      "validity" in element && !(element as HTMLInputElement).validity.valid,
  );
  if (first !== field) return false;
  const cancel = (event: Event) => event.preventDefault();
  form.addEventListener("invalid", cancel, true);
  setTimeout(() => form.removeEventListener("invalid", cancel, true));
  return true;
}

export function SelectControl({
  children,
  controlSize = "medium",
  searchable = false,
  clearable = false,
  label,
  help,
  error,
  showRequired = false,
  value,
  defaultValue,
  onChange,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & {
  controlSize?: "small" | "medium" | "large";
  searchable?: boolean;
  clearable?: boolean;
  /** Shows the field label. Without it, `aria-label` only names the list. */
  label?: string;
  help?: string | undefined;
  error?: string | undefined;
  showRequired?: boolean;
}) {
  const [internal, setInternal] = useState(String(defaultValue ?? ""));
  const [missing, setMissing] = useState(false);
  const native = useRef<HTMLSelectElement>(null);
  const options: {
    value: string;
    label: string;
    selectedLabel?: string;
    disabled?: boolean;
    reason?: string;
  }[] = [];
  const collect = (nodes: ReactNode) =>
    Children.forEach(nodes, (node) => {
      if (
        !isValidElement<{
          value?: string;
          children?: ReactNode;
          disabled?: boolean;
          title?: string;
          "data-selected-label"?: string;
        }>(node)
      )
        return;
      if (node.type === "option")
        options.push({
          value: String(node.props.value ?? ""),
          label: String(node.props.children ?? ""),
          disabled: Boolean(node.props.disabled),
          ...(node.props["data-selected-label"]
            ? { selectedLabel: node.props["data-selected-label"] }
            : {}),
          ...(node.props.title ? { reason: node.props.title } : {}),
        });
      else collect(node.props.children);
    });
  collect(children);
  const current = String(value ?? internal);
  return (
    <div
      className="wl-react-select-control"
      data-labelled={label ? "" : undefined}
    >
      <select
        {...props}
        ref={native}
        value={current}
        onChange={(event) => {
          setInternal(event.currentTarget.value);
          onChange?.(event);
        }}
        tabIndex={-1}
        className="wl-react-form-value"
        aria-hidden="true"
        onInvalid={(event) => {
          event.preventDefault();
          setMissing(true);
          if (!holdFirstInvalid(event.currentTarget)) return;
          event.currentTarget.parentElement
            ?.querySelector<HTMLElement>("input[role=combobox],button")
            ?.focus();
        }}
      >
        {children}
      </select>
      <Select
        size={controlSize}
        searchable={searchable}
        clearable={clearable}
        label={label ?? props["aria-label"] ?? props.name ?? "Selecionar opção"}
        showRequired={showRequired}
        help={help}
        options={options}
        value={current}
        disabled={props.disabled ?? false}
        error={error ?? (missing && !current ? MISSING_OPTION : undefined)}
        onChange={(next) => {
          setInternal(next);
          if (native.current) {
            native.current.value = next;
            onChange?.({
              target: native.current,
              currentTarget: native.current,
            } as ChangeEvent<HTMLSelectElement>);
          }
        }}
      />
    </div>
  );
}
