import { Button, type ButtonVariant } from "./Button";
import { Checkbox } from "./Checkbox";
import { Popover } from "./overlays";

export type TableColumnSettings = {
  hidden: readonly string[];
  onChange: (hidden: string[]) => void;
  required?: readonly string[];
};

export function isRequiredColumn(
  name: string,
  index: number,
  required?: readonly string[],
) {
  return index === 0 || (required?.includes(name) ?? false);
}

export function TableColumnPicker({
  label,
  columns,
  hidden,
  onChange,
  required,
  variant = "text",
}: TableColumnSettings & {
  label: string;
  columns: readonly string[];
  variant?: ButtonVariant;
}) {
  if (columns.length < 2) return null;
  return (
    <Popover
      trigger="Colunas"
      title={"Colunas de " + label}
      align="end"
      triggerVariant={variant}
    >
      <div className="wl-react-column-options">
        {columns.map((name, index) => {
          const locked = isRequiredColumn(name, index, required);
          const selected = !hidden.includes(name);
          return (
            <Checkbox
              key={name}
              label={name}
              disabled={locked}
              checked={locked || selected}
              onChange={() =>
                onChange(
                  selected
                    ? [...hidden, name]
                    : hidden.filter((key) => key !== name),
                )
              }
            />
          );
        })}
        <Button variant="text" onClick={() => onChange([])}>
          Restaurar colunas
        </Button>
      </div>
    </Popover>
  );
}
