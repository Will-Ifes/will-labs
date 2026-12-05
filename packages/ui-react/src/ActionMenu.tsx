import {
  useId,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";
import { Button } from "./Button";
import { FloatingLayer } from "./floating";

export type ActionMenuItem = {
  id: string;
  label: string;
  disabled?: boolean;
  danger?: boolean;
  onSelect: (event: MouseEvent<HTMLButtonElement>) => void;
};
export function ActionMenu({
  label,
  items,
  trigger = "⋮",
  point,
  onClose,
}: {
  label: string;
  items: ActionMenuItem[];
  trigger?: ReactNode;
  point?: { x: number; y: number };
  onClose?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const anchor = useRef<HTMLSpanElement>(null);
  const id = useId();
  const close = (restore: boolean) => {
    setOpen(false);
    onClose?.();
    if (restore) button.current?.focus();
  };
  return (
    <span className="wl-react-action-menu" role="group" aria-label={label}>
      {point ? (
        <span
          ref={anchor}
          style={{
            position: "fixed",
            left: point.x,
            top: point.y,
            width: 1,
            height: 1,
          }}
        />
      ) : (
        <Button
          ref={button}
          variant="text"
          className="wl-react-action-trigger"
          aria-label={label}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls={id}
          onClick={(event) => {
            event.stopPropagation();
            setOpen(!open);
          }}
        >
          {trigger}
        </Button>
      )}
      <FloatingLayer
        open={Boolean(point) || open}
        anchorRef={point ? anchor : button}
        onClose={close}
        id={id}
        role="menu"
        label={label}
        initialFocus
        className="wl-react-menu wl-react-action-panel"
      >
        <div role="group" aria-label="Opções">
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              role="menuitem"
              onKeyDown={(event) => {
                const enabled = Array.from(
                  (
                    event.currentTarget.parentElement ?? event.currentTarget
                  ).querySelectorAll<HTMLButtonElement>(
                    "button:not(:disabled)",
                  ),
                );
                const index = enabled.indexOf(
                  document.activeElement as HTMLButtonElement,
                );
                const next =
                  event.key === "Home"
                    ? 0
                    : event.key === "End"
                      ? enabled.length - 1
                      : event.key === "ArrowDown"
                        ? (index + 1) % enabled.length
                        : event.key === "ArrowUp"
                          ? (index - 1 + enabled.length) % enabled.length
                          : -1;
                if (next >= 0) {
                  event.preventDefault();
                  enabled[next]?.focus();
                }
              }}
              data-danger={item.danger}
              disabled={item.disabled}
              onClick={(event) => {
                event.stopPropagation();
                close(true);
                item.onSelect(event);
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
      </FloatingLayer>
    </span>
  );
}
