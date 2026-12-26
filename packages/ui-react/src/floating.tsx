import {
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";

export type FloatingLayerProps = {
  open: boolean;
  anchorRef: RefObject<HTMLElement | SVGElement | null>;
  onClose: (returnFocus: boolean) => void;
  children: ReactNode;
  className?: string;
  role?: "dialog" | "listbox" | "menu" | "tooltip" | "group";
  label?: string;
  id?: string;
  placement?: "auto" | "top" | "bottom" | "left" | "right";
  initialFocus?: boolean;
  align?: "start" | "center" | "end";
  minWidth?: boolean;
  /** When no side of the anchor has room, use the whole viewport height over the anchor. */
  coversAnchor?: boolean;
  style?: CSSProperties;
};

const MIN_LIST_HEIGHT = 160;
const COMFORTABLE_LIST_HEIGHT = 240;
const COMFORTABLE_LIST_WIDTH = 320;

/** A single viewport-aware layer for selects, menus, popovers and pickers. */
export function FloatingLayer({
  open,
  anchorRef,
  onClose,
  children,
  className = "",
  role = "dialog",
  label,
  id,
  placement = "bottom",
  initialFocus = false,
  align = "start",
  minWidth = false,
  coversAnchor = false,
  style,
}: FloatingLayerProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const [portalHost, setPortalHost] = useState<Element | null>(null);
  useLayoutEffect(() => {
    setPortalHost(
      open ? (anchorRef.current?.closest("dialog") ?? document.body) : null,
    );
  }, [open, anchorRef]);
  const requestClose = useEffectEvent(onClose);
  useLayoutEffect(() => {
    if (!open || !portalHost || !anchorRef.current || !panelRef.current) return;
    const anchor = anchorRef.current;
    const panel = panelRef.current;
    let frame = 0;
    const position = () => {
      if (!anchor.isConnected || !panel.isConnected) return;
      const v = window.visualViewport;
      const x = v?.offsetLeft ?? 0,
        y = v?.offsetTop ?? 0;
      const width = v?.width ?? innerWidth,
        height = v?.height ?? innerHeight;
      const margin = 8,
        gap = 8;
      const leftEdge = x + margin,
        rightEdge = x + width - margin;
      const topEdge = y + margin,
        bottomEdge = y + height - margin;
      const rect = anchor.getBoundingClientRect();
      const screen = Math.max(0, width - 2 * margin);
      // Long options wrap inside the field column instead of spreading over its neighbors.
      const widest = minWidth
        ? Math.min(screen, Math.max(rect.width, COMFORTABLE_LIST_WIDTH))
        : screen;
      panel.style.maxWidth = `${widest}px`;
      panel.style.minWidth = minWidth
        ? `${Math.min(rect.width, width - 2 * margin)}px`
        : "";
      panel.style.maxHeight = `${Math.max(0, height - 2 * margin)}px`;
      panel.style.left = `${leftEdge}px`;
      panel.style.top = `${topEdge}px`;
      const desired = panel.getBoundingClientRect();
      const space = {
        top: Math.max(0, rect.top - topEdge - gap),
        bottom: Math.max(0, bottomEdge - rect.bottom - gap),
        left: Math.max(0, rect.left - leftEdge - gap),
        right: Math.max(0, rightEdge - rect.right - gap),
      };
      const preferred = placement === "auto" ? "bottom" : placement;
      const opposite = {
        top: "bottom",
        bottom: "top",
        left: "right",
        right: "left",
      } as const;
      // Field lists scroll inside, so they shrink instead of leaving the field.
      const keepsColumn =
        minWidth &&
        (preferred === "top" || preferred === "bottom") &&
        Math.max(space.top, space.bottom) >= MIN_LIST_HEIGHT;
      const order = [
        preferred,
        opposite[preferred],
        ...(["bottom", "top", "right", "left"] as const),
      ].filter(
        (side, index, all) =>
          all.indexOf(side) === index &&
          (!keepsColumn || side === "top" || side === "bottom"),
      );
      const fits = (side: keyof typeof space) =>
        (side === "left" || side === "right"
          ? desired.width
          : desired.height) <= space[side];
      const covers = coversAnchor && !order.some(fits);
      const staysPut =
        keepsColumn && space[preferred] >= COMFORTABLE_LIST_HEIGHT;
      const side =
        (staysPut ? preferred : order.find(fits)) ??
        order.reduce(
          (best, candidate) =>
            space[candidate] > space[best] ? candidate : best,
          preferred,
        );
      const horizontal = !covers && (side === "left" || side === "right");
      const room = covers || horizontal ? height - 2 * margin : space[side];
      panel.style.maxWidth = `${horizontal ? Math.min(widest, space[side]) : widest}px`;
      panel.style.maxHeight = `${Math.max(0, room)}px`;
      panel.toggleAttribute(
        "data-cropped",
        panel.scrollHeight > panel.clientHeight,
      );
      const fitted = panel.getBoundingClientRect();
      const wantedLeft = horizontal
        ? side === "right"
          ? rect.right + gap
          : rect.left - gap - fitted.width
        : align === "center"
          ? rect.left + rect.width / 2 - fitted.width / 2
          : align === "end"
            ? rect.right - fitted.width
            : rect.left;
      const wantedTop = horizontal
        ? align === "center"
          ? rect.top + rect.height / 2 - fitted.height / 2
          : align === "end"
            ? rect.bottom - fitted.height
            : rect.top
        : side === "top"
          ? rect.top - gap - fitted.height
          : rect.bottom + gap;
      const left = Math.max(
        leftEdge,
        Math.min(wantedLeft, rightEdge - fitted.width),
      );
      const top = Math.max(
        topEdge,
        Math.min(wantedTop, bottomEdge - fitted.height),
      );
      panel.style.left = `${Math.round(left)}px`;
      panel.style.top = `${Math.round(top)}px`;
      panel.setAttribute("data-placement", side);
      panel.style.setProperty(
        "--wl-arrow-left",
        `${Math.round(Math.max(12, Math.min(fitted.width - 12, rect.left + rect.width / 2 - left)))}px`,
      );
      panel.style.setProperty(
        "--wl-arrow-top",
        `${Math.round(Math.max(12, Math.min(fitted.height - 12, rect.top + rect.height / 2 - top)))}px`,
      );
      panel.style.setProperty(
        "--wl-panel-max-height",
        `${Math.max(0, room)}px`,
      );
      panel.style.visibility = "visible";
    };
    const schedule = () => {
      if (!frame)
        frame = requestAnimationFrame(() => {
          frame = 0;
          position();
        });
    };
    const onScroll = (event: Event) => {
      if (event.target instanceof Node && panel.contains(event.target)) return;
      schedule();
    };
    const outside = (event: PointerEvent) => {
      if (
        !panel.contains(event.target as Node) &&
        !anchor.contains(event.target as Node)
      )
        requestClose(false);
    };
    const key = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        requestClose(true);
      }
    };
    const route = () => requestClose(false);
    const observer = new ResizeObserver(schedule);
    observer.observe(anchor);
    observer.observe(panel);
    window.addEventListener("resize", schedule);
    window.addEventListener("scroll", onScroll, true);
    window.visualViewport?.addEventListener("resize", schedule);
    window.visualViewport?.addEventListener("scroll", schedule);
    document.addEventListener("pointerdown", outside, true);
    document.addEventListener("keydown", key, true);
    window.addEventListener("hashchange", route);
    position();
    if (initialFocus) {
      const target =
        panel.querySelector<HTMLElement>("input:not([disabled])") ??
        panel.querySelector<HTMLElement>('[aria-selected="true"]') ??
        panel.querySelector<HTMLElement>('[role="option"]') ??
        panel.querySelector<HTMLElement>(
          'button:not([disabled]), [href], select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
      (target ?? panel).focus({ preventScroll: true });
    }
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("scroll", onScroll, true);
      window.visualViewport?.removeEventListener("resize", schedule);
      window.visualViewport?.removeEventListener("scroll", schedule);
      document.removeEventListener("pointerdown", outside, true);
      document.removeEventListener("keydown", key, true);
      window.removeEventListener("hashchange", route);
    };
  }, [
    open,
    anchorRef,
    align,
    minWidth,
    coversAnchor,
    placement,
    initialFocus,
    portalHost,
  ]);
  if (!open || !portalHost) return null;
  return createPortal(
    <div
      ref={panelRef}
      id={id}
      className={`wl-floating ${className}`.trim()}
      role={role}
      tabIndex={role === "dialog" ? -1 : undefined}
      aria-label={label}
      style={{ ...style, visibility: "hidden" }}
    >
      {children}
    </div>,
    portalHost,
  );
}
