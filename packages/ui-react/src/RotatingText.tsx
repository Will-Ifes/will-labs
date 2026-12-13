import { useEffect, useRef, useState, useSyncExternalStore } from "react";

export type RotatingTextProps = {
  items: readonly string[];
  typingMs?: number;
  deletingMs?: number;
  holdMs?: number;
  pauseMs?: number;
  showCaret?: boolean;
};
const query = "(prefers-reduced-motion: reduce)";
function subscribe(listener: () => void) {
  const media = window.matchMedia(query);
  media.addEventListener("change", listener);
  return () => media.removeEventListener("change", listener);
}
/** Stable accessible copy accompanies decorative typing, without live-region announcements. */
export function RotatingText({
  items,
  typingMs = 75,
  deletingMs = 35,
  holdMs = 1700,
  pauseMs = 300,
  showCaret = true,
}: RotatingTextProps) {
  const reduced = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => true,
  );
  const root = useRef<HTMLSpanElement>(null);
  const [visible, setVisible] = useState(
    () => typeof IntersectionObserver === "undefined",
  );
  const [active, setActive] = useState(
    () => typeof document !== "undefined" && !document.hidden,
  );
  const [state, setState] = useState({ index: 0, count: 0, erasing: false });
  const index = items.length ? state.index % items.length : 0;
  const letters = Array.from((items[index] ?? "").normalize("NFC"));
  useEffect(() => {
    const onVisibility = () => setActive(!document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    const observer =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver((entries) =>
            setVisible(entries.some((e) => e.isIntersecting)),
          )
        : undefined;
    if (root.current) observer?.observe(root.current);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      observer?.disconnect();
    };
  }, []);
  useEffect(() => {
    if (reduced || !active || !visible || !items.length) return;
    const full = state.count >= letters.length;
    const delay = state.erasing
      ? state.count
        ? deletingMs
        : pauseMs
      : full
        ? holdMs
        : typingMs;
    const timer = window.setTimeout(
      () =>
        setState((current) =>
          current.erasing
            ? current.count
              ? { ...current, count: current.count - 1 }
              : {
                  index: (current.index + 1) % items.length,
                  count: 0,
                  erasing: false,
                }
            : full
              ? { ...current, erasing: true }
              : { ...current, count: current.count + 1 },
        ),
      Math.max(16, delay),
    );
    return () => window.clearTimeout(timer);
  }, [
    reduced,
    active,
    visible,
    items.length,
    letters.length,
    state.count,
    state.erasing,
    typingMs,
    deletingMs,
    holdMs,
    pauseMs,
  ]);
  if (!items.length) return null;
  return (
    <span
      ref={root}
      className="wl-react-rotating-text"
      data-motion={reduced ? "reduced" : "typing"}
    >
      <span className="ui-visually-hidden">{items.join(". ")}</span>
      <span className="wl-react-rotating-text-visual" aria-hidden="true">
        {reduced ? items[0] : letters.slice(0, state.count).join("")}
        {showCaret && <span className="wl-react-rotating-text-caret" />}
      </span>
    </span>
  );
}
