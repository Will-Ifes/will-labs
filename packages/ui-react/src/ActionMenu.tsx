import {
  useId,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";
import { Button, type ButtonProps, type ButtonVariant } from "./Button";
import { FloatingLayer } from "./floating";
import { useOverlayAction } from "./useOverlayAction";

export type ActionMenuItem = {
  id: string;
  label: string;
  icon?: ReactNode;
  disabled?: boolean;
  danger?: boolean;
  onSelect: (event: MouseEvent<HTMLButtonElement>) => unknown;
  closeOnSuccess?: boolean;
  onError?: (error: unknown) => void;
};
export function ActionMenu({
  label,
  items,
  trigger,
  triggerVariant = "text",
  triggerLayout = "default",
  header,
  point,
  onClose,
}: {
  label: string;
  items: ActionMenuItem[];
  trigger?: ReactNode;
  triggerVariant?: ButtonVariant;
  triggerLayout?: ButtonProps["layout"];
  header?: ReactNode;
  point?: { x: number; y: number };
  onClose?: () => void;
}) {
  const { pending, run, isRunning } = useOverlayAction();
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const anchor = useRef<HTMLSpanElement>(null);
  const id = useId();
  const close = (restore: boolean) => {
    if (isRunning()) return;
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
          variant={triggerVariant}
          layout={triggerLayout}
          className="wl-react-action-trigger"
          aria-label={label}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls={id}
          onClick={(event) => {
            event.stopPropagation();
            if (!isRunning()) setOpen(!open);
          }}
        >
          {trigger === undefined ? (
            <svg
              width="1em"
              height="1em"
              viewBox="0 0 16 16"
              fill="currentColor"
              aria-hidden="true"
              focusable="false"
            >
              <circle cx="8" cy="3" r="1.3" />
              <circle cx="8" cy="8" r="1.3" />
              <circle cx="8" cy="13" r="1.3" />
            </svg>
          ) : (
            trigger
          )}
        </Button>
      )}
      <FloatingLayer
        open={Boolean(point) || open}
        anchorRef={point ? anchor : button}
        onClose={close}
        {...(header ? { align: "end" as const } : { id })}
        role={header ? "group" : "menu"}
        label={label}
        initialFocus
        className={`wl-react-menu wl-react-action-panel${header ? " wl-react-action-panel--with-header" : ""}`}
      >
        {header && <div className="wl-react-action-header">{header}</div>}
        <div
          id={header ? id : undefined}
          role={header ? "menu" : "group"}
          aria-label={header ? label : "Opções"}
        >
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              role="menuitem"
              onKeyDown={(event) => {
                if (isRunning()) return;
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
              aria-busy={pending === item.id || undefined}
              disabled={item.disabled}
              aria-disabled={pending !== null || undefined}
              onClick={(event) => {
                event.stopPropagation();
                run(
                  item.id,
                  () => item.onSelect(event),
                  () => {
                    if (
                      item.closeOnSuccess !== false &&
                      !event.defaultPrevented
                    )
                      close(true);
                  },
                  item.onError,
                );
              }}
            >
              {item.icon && (
                <span className="wl-react-action-icon" aria-hidden="true">
                  {item.icon}
                </span>
              )}
              {pending === item.id && (
                <span aria-hidden="true" className="wl-react-button-spinner" />
              )}
              {item.label}
            </button>
          ))}
        </div>
      </FloatingLayer>
    </span>
  );
}
