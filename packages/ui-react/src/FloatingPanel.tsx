import {
  useCallback,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { IconButton } from "./IconButton";

export function FloatingPanel({
  id,
  title,
  children,
  onClose,
}: {
  id: string;
  title: string;
  children: ReactNode;
  onClose: () => void;
}) {
  const label = useId();
  const box = useRef<HTMLDivElement>(null);
  const grip = useRef<HTMLButtonElement>(null);
  const drag = useRef<{ x: number; y: number; id: number } | null>(null);
  const [position, setPosition] = useState({ left: 16, top: 16 });
  const move = useCallback((x: number, y: number) => {
    const rect = box.current?.getBoundingClientRect();
    if (!rect) return;
    const v = window.visualViewport;
    const left = v?.offsetLeft ?? 0,
      top = v?.offsetTop ?? 0;
    const bound = (value: number, min: number, max: number) =>
      Math.max(min, Math.min(value, max));
    setPosition({
      left: bound(x, left, left + (v?.width ?? innerWidth) - rect.width),
      top: bound(y, top, top + (v?.height ?? innerHeight) - rect.height),
    });
  }, []);
  useLayoutEffect(() => {
    const origin = document.activeElement;
    const panel = box.current;
    if (!panel) return;
    const v = window.visualViewport;
    const resize = () => {
      panel.style.maxWidth = (v?.width ?? innerWidth) + "px";
      panel.style.maxHeight = (v?.height ?? innerHeight) + "px";
      const rect = panel.getBoundingClientRect();
      move(rect.left, rect.top);
    };
    resize();
    move(
      innerWidth - panel.offsetWidth - 16,
      innerHeight - panel.offsetHeight - 16,
    );
    panel.focus();
    const observer =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null;
    observer?.observe(panel);
    window.addEventListener("resize", resize);
    v?.addEventListener("resize", resize);
    v?.addEventListener("scroll", resize);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", resize);
      v?.removeEventListener("resize", resize);
      v?.removeEventListener("scroll", resize);
      if (origin instanceof HTMLElement && origin.isConnected) origin.focus();
    };
  }, [move]);
  useLayoutEffect(() => {
    const panel = box.current;
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape" && !event.defaultPrevented) {
        event.stopPropagation();
        onClose();
      }
    }
    panel?.addEventListener("keydown", escape);
    return () => panel?.removeEventListener("keydown", escape);
  }, [onClose]);
  const startDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (
      event.button !== 0 ||
      !event.isPrimary ||
      !(event.target instanceof Element)
    )
      return;
    const handle = grip.current?.contains(event.target);
    const interactive = event.target.closest(
      "a, button, input, select, textarea, label, [contenteditable], [tabindex], [draggable=true], pre, code",
    );
    if (
      !handle &&
      (event.pointerType === "touch" ||
        (interactive && interactive !== event.currentTarget))
    )
      return;
    event.preventDefault();
    if (handle) grip.current?.focus({ preventScroll: true });
    drag.current = {
      x: event.clientX - position.left,
      y: event.clientY - position.top,
      id: event.pointerId,
    };
    event.currentTarget.setAttribute("data-dragging", "");
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  return createPortal(
    <div
      id={id}
      ref={box}
      role="dialog"
      aria-labelledby={label}
      tabIndex={-1}
      className="wl-floating-panel"
      style={position}
      onPointerDown={startDrag}
      onPointerMove={(event) => {
        const current = drag.current;
        if (current?.id === event.pointerId)
          move(event.clientX - current.x, event.clientY - current.y);
      }}
      onLostPointerCapture={(event) => {
        if (event.pointerId !== drag.current?.id) return;
        drag.current = null;
        event.currentTarget.removeAttribute("data-dragging");
      }}
    >
      <div className="wl-floating-bar">
        <button
          type="button"
          className="wl-floating-grip"
          aria-label="Mover painel com as setas"
          ref={grip}
          onKeyDown={(e) => {
            const { key } = e;
            if (
              !["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(key)
            )
              return;
            e.preventDefault();
            move(
              position.left +
                (key === "ArrowLeft" ? -16 : key === "ArrowRight" ? 16 : 0),
              position.top +
                (key === "ArrowUp" ? -16 : key === "ArrowDown" ? 16 : 0),
            );
          }}
        >
          <svg
            width="1em"
            height="1em"
            viewBox="0 0 16 16"
            fill="currentColor"
            aria-hidden="true"
            focusable="false"
          >
            <circle cx="5" cy="3" r="1.4" />
            <circle cx="11" cy="3" r="1.4" />
            <circle cx="5" cy="8" r="1.4" />
            <circle cx="11" cy="8" r="1.4" />
            <circle cx="5" cy="13" r="1.4" />
            <circle cx="11" cy="13" r="1.4" />
          </svg>
          <span id={label}>{title}</span>
        </button>
        <IconButton
          aria-label="Fechar painel"
          onClick={onClose}
          icon={
            <svg
              width="1em"
              height="1em"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              focusable="false"
            >
              <path d="m4 4 8 8m0-8-8 8" />
            </svg>
          }
        />
      </div>
      <div className="wl-floating-body">{children}</div>
    </div>,
    document.body,
  );
}
