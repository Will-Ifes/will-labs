import {
  Children,
  isValidElement,
  useRef,
  useState,
  type ChangeEvent,
  type ReactNode,
  type SelectHTMLAttributes,
} from "react";
import { Select } from "./selectors";

export function SelectControl({
  children,
  value,
  defaultValue,
  onChange,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  const [internal, setInternal] = useState(String(defaultValue ?? ""));
  const native = useRef<HTMLSelectElement>(null);
  const options: {
    value: string;
    label: string;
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
        }>(node)
      )
        return;
      if (node.type === "option")
        options.push({
          value: String(node.props.value ?? ""),
          label: String(node.props.children ?? ""),
          disabled: Boolean(node.props.disabled),
          ...(node.props.title ? { reason: node.props.title } : {}),
        });
      else collect(node.props.children);
    });
  collect(children);
  const current = String(value ?? internal);
  return (
    <div className="wl-react-select-control">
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
          event.currentTarget.parentElement?.querySelector("button")?.focus();
        }}
      >
        {children}
      </select>
      <Select
        label={props["aria-label"] ?? props.name ?? "Selecionar opção"}
        options={options}
        value={current}
        disabled={props.disabled ?? false}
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
