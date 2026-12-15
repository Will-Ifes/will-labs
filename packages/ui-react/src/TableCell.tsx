import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Tooltip } from "./overlays";

function clipped(element: HTMLElement) {
  if (
    element.scrollWidth > element.clientWidth ||
    element.scrollHeight > element.clientHeight
  )
    return true;
  return Array.from(
    element.querySelectorAll<HTMLElement>("strong,small,span,a,div"),
  ).some((node) => node.clientWidth > 0 && node.scrollWidth > node.clientWidth);
}
let observer: ResizeObserver | undefined;
function observeCell(node: HTMLElement) {
  if (typeof ResizeObserver === "undefined") return;
  observer ??= new ResizeObserver((entries) => {
    for (const entry of entries) {
      const target = entry.target as HTMLElement;
      target.tabIndex =
        clipped(target) &&
        !target.querySelector("a,button,input,select,textarea,summary")
          ? 0
          : -1;
    }
  });
  observer.observe(node);
  return () => observer?.unobserve(node);
}
export function TableCell({ children }: { children: ReactNode }) {
  const anchor = useRef<HTMLDivElement>(null);
  const [hint, setHint] = useState("");
  useLayoutEffect(() => {
    return anchor.current ? observeCell(anchor.current) : undefined;
  });
  const reveal = () => {
    const node = anchor.current;
    if (!node || !clipped(node)) return;
    setHint(node.innerText || node.textContent || "");
  };
  const hide = () => setHint("");
  return (
    <div
      className="wl-react-cell-content"
      ref={anchor}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") reveal();
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") hide();
      }}
      onFocus={reveal}
      onBlur={hide}
      onPointerUp={(event) => {
        if (
          (event.target as HTMLElement).closest(
            "button,a,input,select,textarea,summary",
          )
        )
          return;
        if (
          event.pointerType === "touch" &&
          anchor.current &&
          clipped(anchor.current)
        ) {
          event.stopPropagation();
          reveal();
        }
      }}
      tabIndex={-1}
    >
      {children}
      {hint && (
        <Tooltip
          label={hint}
          text={hint}
          anchorRef={anchor}
          open
          onClose={hide}
        />
      )}
    </div>
  );
}
