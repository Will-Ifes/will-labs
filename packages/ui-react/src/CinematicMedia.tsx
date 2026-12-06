import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Button } from "./Button";
export type CinematicMediaProps = {
  poster: string;
  fallbackPoster?: string;
  src?: string;
  label: string;
  autoPlay?: boolean;
  loop?: boolean;
  controls?: boolean;
  credits?: { label: string; href: string };
  onFailure?: () => void;
};
const motionQuery = "(prefers-reduced-motion: reduce)";
function subscribeMotion(callback: () => void) {
  const q = window.matchMedia(motionQuery);
  q.addEventListener("change", callback);
  return () => q.removeEventListener("change", callback);
}
/** Progressive decorative media; a failure never replaces or blocks the surrounding form. */
export function CinematicMedia({
  poster,
  fallbackPoster,
  src,
  label,
  autoPlay = true,
  loop = false,
  controls = true,
  credits,
  onFailure,
}: CinematicMediaProps) {
  const reduced = useSyncExternalStore(
    subscribeMotion,
    () => window.matchMedia(motionQuery).matches,
    () => true,
  );
  const root = useRef<HTMLElement>(null),
    video = useRef<HTMLVideoElement>(null);
  const [visible, setVisible] = useState(
      () => typeof IntersectionObserver === "undefined",
    ),
    [tabVisible, setTabVisible] = useState(
      () => typeof document !== "undefined" && !document.hidden,
    ),
    [ready, setReady] = useState(false),
    [requested, setRequested] = useState(false),
    [paused, setPaused] = useState(false),
    [playing, setPlaying] = useState(false),
    [ended, setEnded] = useState(false),
    [failed, setFailed] = useState(false),
    [posterFailed, setPosterFailed] = useState(false);
  const autoEligible =
    autoPlay &&
    typeof IntersectionObserver !== "undefined" &&
    !reduced &&
    typeof window !== "undefined" &&
    (!controls || window.matchMedia("(min-width: 761px)").matches) &&
    !(navigator as Navigator & { connection?: { saveData?: boolean } })
      .connection?.saveData;
  const load =
    Boolean(src) &&
    !failed &&
    !reduced &&
    (requested || (autoEligible && ready));
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const observer =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => setVisible(entries.some((e) => e.isIntersecting)),
            { threshold: 0.08 },
          )
        : undefined;
    if (observer) observer.observe(el);
    const onVisibility = () => setTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      observer?.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);
  useEffect(() => {
    if (!autoEligible) return;
    const timer = window.setTimeout(() => setReady(true), 1200);
    return () => clearTimeout(timer);
  }, [autoEligible]);
  useEffect(() => {
    const el = video.current;
    if (!el) return;
    if (load && visible && tabVisible && !paused && (!ended || loop)) {
      void el.play().catch(() => setPlaying(false));
    } else el.pause();
  }, [load, visible, tabVisible, paused, ended, loop]);
  useEffect(() => {
    if (!load) return;
    const el = video.current;
    return () => {
      if (el) {
        el.pause();
        el.removeAttribute("src");
        el.load();
      }
    };
  }, [load]);
  const toggle = () => {
    if (playing) {
      setPaused(true);
      video.current?.pause();
    } else {
      if (ended && video.current) video.current.currentTime = 0;
      setRequested(true);
      setPaused(false);
      setEnded(false);
      void video.current?.play().catch(() => setPlaying(false));
    }
  };
  return (
    <figure
      ref={root}
      className="wl-react-cinematic-media"
      aria-label={label}
      data-state={
        failed ? "fallback" : playing ? "playing" : ended ? "ended" : "poster"
      }
    >
      <img
        src={posterFailed ? (fallbackPoster ?? poster) : poster}
        alt=""
        width="1280"
        height="960"
        decoding="async"
        onError={() => {
          setPosterFailed(true);
          onFailure?.();
        }}
      />
      {load && (
        <video
          ref={video}
          src={src}
          poster={poster}
          preload="none"
          playsInline
          muted
          loop={loop}
          aria-hidden="true"
          tabIndex={-1}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={() => {
            if (!loop) {
              setPlaying(false);
              setEnded(true);
            }
          }}
          onError={() => {
            setFailed(true);
            setPlaying(false);
            onFailure?.();
          }}
        />
      )}
      {(credits || (controls && src && !reduced && !failed)) && (
        <figcaption className="wl-react-cinematic-controls">
          {controls && src && !reduced && !failed && (
            <Button
              variant="outline"
              size="small"
              onClick={toggle}
              aria-pressed={playing}
            >
              {playing
                ? "Pausar apresentação"
                : ended
                  ? "Rever apresentação"
                  : "Reproduzir apresentação"}
            </Button>
          )}
          {credits && (
            <a href={credits.href} target="_blank" rel="noopener noreferrer">
              {credits.label}
            </a>
          )}
        </figcaption>
      )}
    </figure>
  );
}
