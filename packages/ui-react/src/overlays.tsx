import {
  useEffect,
  useEffectEvent,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { Button, type ButtonVariant } from "./Button";
import { IconButton } from "./IconButton";
import { FloatingLayer } from "./floating";
import { DialogContentContext } from "./dialog-context";

export type DialogProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  triggerRef?: RefObject<HTMLElement | null>;
  description?: string;
  dismissible?: boolean;
};
function DialogBase({
  open,
  onClose,
  title,
  children,
  footer,
  triggerRef,
  drawer,
  description,
  dismissible = true,
}: DialogProps & { drawer: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  const wasOpen = useRef(false);
  const requestClose = useEffectEvent(() => {
    if (dismissible) onClose();
  });
  const previousFocus = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      previousFocus.current =
        triggerRef?.current ??
        (document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null);
      dialog.showModal();
      wasOpen.current = true;
    }
    if (!open && dialog.open) dialog.close();
    if (!open && wasOpen.current) {
      wasOpen.current = false;
      previousFocus.current?.focus({ preventScroll: true });
    }
  }, [open, triggerRef]);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const cancel = (event: Event) => {
      event.preventDefault();
      requestClose();
    };
    // Backdrop clicks land on the dialog itself; Escape (cancel) is the keyboard path.
    const backdrop = (event: MouseEvent) => {
      if (event.target === dialog) requestClose();
    };
    dialog.addEventListener("cancel", cancel);
    dialog.addEventListener("mousedown", backdrop);
    return () => {
      if (dialog.open) dialog.close();
      if (wasOpen.current && previousFocus.current?.isConnected)
        previousFocus.current.focus({ preventScroll: true });
      dialog.removeEventListener("cancel", cancel);
      dialog.removeEventListener("mousedown", backdrop);
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className={`wl-react-dialog ${drawer ? "wl-react-drawer" : "wl-react-modal"}`}
      aria-labelledby={`${id}-title`}
      aria-describedby={description ? `${id}-description` : undefined}
      aria-busy={!dismissible || undefined}
    >
      <div className="wl-react-dialog-layout">
        <header>
          <div>
            <h2 id={`${id}-title`}>{title}</h2>
            {description && <p id={`${id}-description`}>{description}</p>}
          </div>
          <IconButton
            aria-label={`Fechar ${title}`}
            onClick={onClose}
            disabled={!dismissible}
          />
        </header>
        <div className="wl-react-dialog-body">
          <DialogContentContext value={true}>{children}</DialogContentContext>
        </div>
        {footer && <footer>{footer}</footer>}
      </div>
    </dialog>
  );
}
export function Modal(props: DialogProps) {
  return <DialogBase {...props} drawer={false} />;
}
export function Drawer(props: DialogProps) {
  return <DialogBase {...props} drawer />;
}

export type PopoverProps = {
  trigger?: ReactNode;
  open?: boolean;
  anchorRef?: RefObject<HTMLElement | SVGElement | null>;
  onClose?: (returnFocus: boolean) => void;
  title: string;
  children: ReactNode;
  placement?: "auto" | "top" | "bottom" | "left" | "right";
  align?: "start" | "center" | "end";
  triggerVariant?: ButtonVariant;
  action?: string;
  onAction?: () => void;
};
export function Popover({
  open: controlledOpen,
  anchorRef: externalAnchor,
  onClose: externalClose,
  trigger,
  title,
  children,
  placement = "auto",
  align = "start",
  triggerVariant = "outline",
  action,
  onAction,
}: PopoverProps) {
  const [internalOpen, setOpen] = useState(false);
  const open = controlledOpen ?? internalOpen;
  const button = useRef<HTMLButtonElement>(null);
  const anchor = externalAnchor ?? button;
  const id = useId();
  const close = (focus: boolean) => {
    setOpen(false);
    externalClose?.(focus);
    if (focus) anchor.current?.focus({ preventScroll: true });
  };
  return (
    <>
      {!externalAnchor && (
        <Button
          ref={button}
          variant={triggerVariant}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls={open ? id : undefined}
          onClick={() => (open ? close(true) : setOpen(true))}
        >
          {trigger}
        </Button>
      )}
      <FloatingLayer
        open={open}
        anchorRef={anchor}
        onClose={close}
        id={id}
        className="wl-react-popover"
        role="dialog"
        label={title}
        placement={placement}
        align={align}
        initialFocus
      >
        <span className="wl-react-arrow" aria-hidden="true" />
        <header>
          <strong>{title}</strong>
          <IconButton
            aria-label={`Fechar ${title}`}
            icon={<span aria-hidden="true">×</span>}
            onClick={() => close(true)}
          />
        </header>
        <div>{children}</div>
        {action && (
          <Button
            variant="text"
            onClick={() => {
              onAction?.();
              close(true);
            }}
          >
            {action}
          </Button>
        )}
      </FloatingLayer>
    </>
  );
}

export type MenuItem = { id: string; label: string; disabled?: boolean };
export function Dropdown({
  label,
  items,
  onSelect,
}: {
  label: string;
  items: MenuItem[];
  onSelect: (item: MenuItem) => void;
}) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const options = useRef<Array<HTMLButtonElement | null>>([]);
  const id = useId();
  const close = (focus: boolean) => {
    setOpen(false);
    if (focus) trigger.current?.focus({ preventScroll: true });
  };
  const show = () => setOpen(true);
  // Focus after commit; a rAF delay could land after the user moved focus.
  useEffect(() => {
    if (open)
      options.current
        .find((item) => item && !item.disabled)
        ?.focus({ preventScroll: true });
  }, [open]);
  const moveFocus = (event: KeyboardEvent<HTMLButtonElement>) => {
    const enabled = options.current.filter(
      (item): item is HTMLButtonElement => !!item && !item.disabled,
    );
    const current = enabled.indexOf(
      document.activeElement as HTMLButtonElement,
    );
    const next =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? enabled.length - 1
          : event.key === "ArrowDown"
            ? (current + 1) % enabled.length
            : event.key === "ArrowUp"
              ? (current - 1 + enabled.length) % enabled.length
              : -1;
    if (next >= 0) {
      event.preventDefault();
      enabled[next]?.focus();
    }
  };
  return (
    <>
      <Button
        ref={trigger}
        variant="outline"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => (open ? close(true) : show())}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            show();
          }
        }}
      >
        {label} <span aria-hidden="true">⌄</span>
      </Button>
      <FloatingLayer
        open={open}
        anchorRef={trigger}
        onClose={close}
        id={id}
        role="menu"
        initialFocus
        label={label}
        minWidth
        className="wl-react-menu"
      >
        {items.map((item, index) => (
          <button
            key={item.id}
            ref={(node) => {
              options.current[index] = node;
            }}
            type="button"
            role="menuitem"
            disabled={item.disabled}
            onKeyDown={moveFocus}
            onClick={() => {
              onSelect(item);
              close(true);
            }}
          >
            {item.label}
          </button>
        ))}
      </FloatingLayer>
    </>
  );
}

export function Tooltip({
  label,
  text,
  open: controlledOpen,
  anchorRef: externalAnchor,
  children,
  onClose,
}: {
  label: string;
  text?: string;
  open?: boolean;
  anchorRef?: RefObject<HTMLElement | SVGElement | null>;
  children?: ReactNode;
  onClose?: () => void;
}) {
  const [internalOpen, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const id = useId();
  const open = controlledOpen ?? internalOpen;
  return (
    <>
      {!externalAnchor && (
        <Button
          ref={trigger}
          variant="outline"
          aria-describedby={id}
          onPointerEnter={() => setOpen(true)}
          onPointerLeave={() => setOpen(false)}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
        >
          {label}
        </Button>
      )}
      <FloatingLayer
        open={open}
        anchorRef={externalAnchor ?? trigger}
        onClose={() => {
          setOpen(false);
          onClose?.();
        }}
        id={id}
        role="tooltip"
        label={label}
        placement={externalAnchor ? "auto" : "top"}
        align="center"
        className="wl-react-tooltip"
      >
        {children ?? text}
      </FloatingLayer>
    </>
  );
}
