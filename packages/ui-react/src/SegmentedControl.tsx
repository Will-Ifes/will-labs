import { useRef } from "react";
import { Button } from "./Button";
export type SegmentedOption = {
  value: string;
  label: string;
  disabled?: boolean;
};
export type SegmentedControlProps = {
  label: string;
  options: SegmentedOption[];
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
};
export function SegmentedControl({
  label,
  options,
  value,
  onChange,
  disabled = false,
}: SegmentedControlProps) {
  const group = useRef<HTMLDivElement>(null);
  return (
    <div
      ref={group}
      role="group"
      aria-label={label}
      className="wl-react-segmented"
    >
      {options.map((option) => (
        <Button
          key={option.value}
          variant="text"
          disabled={disabled || option.disabled}
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          onKeyDown={(event) => {
            if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key))
              return;
            const enabled = options.filter(
              (item) => !disabled && !item.disabled,
            );
            if (!enabled.length) return;
            const current = enabled.findIndex(
              (item) => item.value === option.value,
            );
            const index =
              event.key === "Home"
                ? 0
                : event.key === "End"
                  ? enabled.length - 1
                  : (current +
                      (event.key === "ArrowRight" ? 1 : -1) +
                      enabled.length) %
                    enabled.length;
            const next = enabled[index];
            if (!next) return;
            event.preventDefault();
            onChange(next.value);
            const buttons = group.current?.querySelectorAll<HTMLButtonElement>(
              "button[aria-pressed]",
            );
            buttons?.item(options.indexOf(next))?.focus();
          }}
        >
          {option.label}
        </Button>
      ))}
    </div>
  );
}
