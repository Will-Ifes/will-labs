import { useEffect, type RefObject } from "react";

// The thumb is a sibling of the scrolling element so it never takes up a column.
function overlay(view: HTMLElement, host: HTMLElement, idleMs: number) {
  const page = view === document.documentElement;
  const source = page ? window : view;
  const layer = document.createElement("div");
  layer.className = "wl-scroll-layer";
  layer.setAttribute("aria-hidden", "true");
  host.append(layer);
  view.setAttribute("data-wl-overlay", "");
  let timer: number | undefined;
  let dragging = false;

  function reveal() {
    layer.setAttribute("data-visible", "");
    window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      if (
        !dragging &&
        !layer.matches(":hover") &&
        (page || document.activeElement !== view)
      )
        layer.removeAttribute("data-visible");
    }, idleMs);
  }

  function axis(vertical: boolean) {
    const thumb = document.createElement("div");
    thumb.className = vertical ? "wl-scroll-y" : "wl-scroll-x";
    layer.append(thumb);
    let ratio = 0;
    let start = 0;
    let offset = 0;
    const position = () => (vertical ? view.scrollTop : view.scrollLeft);
    const coordinate = (event: PointerEvent) =>
      vertical ? event.clientY : event.clientX;

    thumb.onpointerdown = (event) => {
      if (event.button !== 0) return;
      event.preventDefault();
      thumb.setPointerCapture(event.pointerId);
      dragging = true;
      start = coordinate(event);
      offset = position();
    };
    thumb.onpointermove = (event) => {
      if (!thumb.hasPointerCapture(event.pointerId) || !ratio) return;
      const next = offset + (coordinate(event) - start) / ratio;
      if (vertical) view.scrollTop = next;
      else view.scrollLeft = next;
    };
    thumb.onlostpointercapture = () => {
      dragging = false;
      reveal();
    };
    thumb.onwheel = (event) => {
      if (page || event.ctrlKey) return;
      event.preventDefault();
      view.scrollBy(event.deltaX, event.deltaY);
    };

    return () => {
      const viewport = vertical ? view.clientHeight : view.clientWidth;
      const total = vertical ? view.scrollHeight : view.scrollWidth;
      const range = total - viewport;
      thumb.hidden = range <= 0;
      if (thumb.hidden) return;
      const header = vertical
        ? page
          ? document.querySelector("[data-wl-scroll-header]")
          : view.querySelector("thead")
        : null;
      const inset = Math.min(
        viewport,
        header?.getBoundingClientRect().height ?? 0,
      );
      const footer = vertical
        ? page
          ? document.querySelector("[data-wl-scroll-footer]")
          : view.querySelector("tfoot")
        : null;
      const track = Math.max(
        0,
        viewport - inset - (footer?.getBoundingClientRect().height ?? 0),
      );
      if (vertical) thumb.style.top = inset + "px";
      const length = Math.min(
        track,
        Math.max(28, (track * track) / (track + range)),
      );
      ratio = (track - length) / range;
      const shift = Math.max(0, Math.min(range, position())) * ratio;
      if (vertical) thumb.style.height = length + "px";
      else thumb.style.width = length + "px";
      thumb.style.transform = vertical
        ? "translateY(" + shift + "px)"
        : "translateX(" + shift + "px)";
    };
  }

  const vertical = axis(true);
  const horizontal = axis(false);
  const measure = () => {
    vertical();
    horizontal();
  };
  const scroll = () => {
    measure();
    reveal();
  };
  const resize = new ResizeObserver(measure);
  resize.observe(view);
  const header = page
    ? document.querySelector("[data-wl-scroll-header]")
    : view.querySelector("thead");
  if (header) resize.observe(header);
  const footer = page
    ? document.querySelector("[data-wl-scroll-footer]")
    : view.querySelector("tfoot");
  if (footer) resize.observe(footer);
  const content = page ? document.body : view.firstElementChild;
  if (content) resize.observe(content);
  source.addEventListener("scroll", scroll, { passive: true });
  layer.addEventListener("pointerenter", reveal);
  layer.addEventListener("pointerleave", reveal);
  if (!page) {
    view.addEventListener("focus", reveal);
    view.addEventListener("blur", reveal);
  }
  window.addEventListener("resize", measure);
  measure();
  return () => {
    window.clearTimeout(timer);
    resize.disconnect();
    source.removeEventListener("scroll", scroll);
    window.removeEventListener("resize", measure);
    view.removeEventListener("focus", reveal);
    view.removeEventListener("blur", reveal);
    view.removeAttribute("data-wl-overlay");
    layer.remove();
  };
}

/** Apply transient scrollbars to the document or a mounted table viewport. */
export function useScrollbars(
  idleMs = 500,
  scope?: RefObject<HTMLElement | null>,
  enabled = true,
) {
  useEffect(() => {
    const root = document.documentElement;
    if (
      !enabled ||
      typeof ResizeObserver === "undefined" ||
      window.matchMedia("(forced-colors: active)").matches
    )
      return;
    if (scope) {
      const view = scope.current;
      if (view?.parentElement) return overlay(view, view.parentElement, idleMs);
      return;
    }
    const detach = overlay(root, document.body, idleMs);
    const timers = new Map<HTMLElement, number>();
    const activate = (event: Event) => {
      const target = event.target === document ? root : event.target;
      if (!(target instanceof HTMLElement)) return;
      if (target === root || target.hasAttribute("data-wl-overlay")) return;
      delete target.dataset["wlFading"];
      target.dataset["wlScrolling"] = "true";
      window.clearTimeout(timers.get(target));
      timers.set(
        target,
        window.setTimeout(() => {
          target.dataset["wlFading"] = "true";
          delete target.dataset["wlScrolling"];
          timers.set(
            target,
            window.setTimeout(() => {
              delete target.dataset["wlFading"];
              timers.delete(target);
            }, 400),
          );
        }, idleMs),
      );
    };
    root.dataset["wlScrollbars"] = "auto-hide";
    document.addEventListener("scroll", activate, true);
    return () => {
      document.removeEventListener("scroll", activate, true);
      detach();
      delete root.dataset["wlScrollbars"];
      timers.forEach((timer, target) => {
        window.clearTimeout(timer);
        delete target.dataset["wlFading"];
        delete target.dataset["wlScrolling"];
      });
    };
  }, [idleMs, scope, enabled]);
}
