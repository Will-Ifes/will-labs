import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
  type ReactNode,
} from "react";
import { NavigationIcon } from "./NavigationIcon";
import { Button } from "./Button";
import { Surface } from "./Surface";

export function Avatar({
  name,
  size = "medium",
}: {
  name: string;
  size?: "small" | "medium" | "large";
}) {
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
  return (
    <span
      className={`ui-avatar ui-avatar--${size}`}
      role="img"
      aria-label={name}
    >
      {initials}
    </span>
  );
}
export function ImageFigure({
  src,
  alt,
  caption,
  interactive = false,
}: {
  src: string;
  alt: string;
  caption?: string | undefined;
  interactive?: boolean;
}) {
  return <ImageViewer key={src} {...{ src, alt, caption, interactive }} />;
}
function ImageViewer({
  src,
  alt,
  caption,
  interactive,
}: Parameters<typeof ImageFigure>[0]) {
  const [failed, setFailed] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [rotation, rotate] = useState(0);
  const [offset, pan] = useState({ x: 0, y: 0 });
  const start = useRef<{ x: number; y: number } | null>(null);
  function scale(value: number) {
    setZoom(value);
    pan({ x: 0, y: 0 });
  }
  return (
    <figure className="ui-image-figure">
      <div className="ui-image-frame">
        {failed ? (
          <span role="img" aria-label={alt}>
            Imagem indisponível
          </span>
        ) : (
          <img
            src={src}
            alt={alt}
            onError={() => setFailed(true)}
            draggable={false}
            style={
              interactive
                ? {
                    transform:
                      "translate(" +
                      offset.x +
                      "px," +
                      offset.y +
                      "px) rotate(" +
                      rotation +
                      "deg) scale(" +
                      zoom +
                      ")",
                    touchAction: zoom > 1 ? "none" : "auto",
                    cursor: zoom > 1 ? "grab" : "auto",
                  }
                : undefined
            }
            onPointerDown={(e) => {
              if (zoom <= 1) return;
              start.current = {
                x: e.clientX - offset.x,
                y: e.clientY - offset.y,
              };
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onLostPointerCapture={() => {
              start.current = null;
            }}
            onPointerMove={(e) => {
              if (
                !start.current ||
                !e.currentTarget.hasPointerCapture(e.pointerId)
              )
                return;
              const clamp = (v: number, size: number) =>
                Math.sign(v) * Math.min(Math.abs(v), (size * (zoom - 1)) / 2);
              pan({
                x: clamp(
                  e.clientX - start.current.x,
                  e.currentTarget.clientWidth,
                ),
                y: clamp(
                  e.clientY - start.current.y,
                  e.currentTarget.clientHeight,
                ),
              });
            }}
          />
        )}
      </div>
      {interactive && !failed && (
        <div className="wl-image-actions">
          <Button
            size="small"
            variant="outline"
            disabled={zoom <= 1}
            onClick={() => scale(zoom - 0.5)}
          >
            Reduzir
          </Button>
          <output>{zoom * 100}%</output>
          <Button
            size="small"
            variant="outline"
            disabled={zoom >= 4}
            onClick={() => scale(zoom + 0.5)}
          >
            Ampliar
          </Button>
          <Button
            size="small"
            variant="text"
            onClick={() => {
              rotate((rotation + 90) % 360);
              scale(zoom);
            }}
          >
            Girar
          </Button>
          <Button
            size="small"
            variant="text"
            onClick={() => {
              scale(1);
              rotate(0);
            }}
          >
            Restaurar
          </Button>
        </div>
      )}
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}
export type CarouselItem = {
  id: string;
  title: string;
  text: string;
  action?: ReactNode;
};
export function Carousel({
  title,
  items,
  visibleCount = 3,
}: {
  title: string;
  items: CarouselItem[];
  visibleCount?: number;
}) {
  const region = useRef<HTMLDivElement>(null),
    drag = useRef<{ id: number; x: number; scroll: number } | null>(null);
  const [active, setActive] = useState(0);
  const [atEnd, setAtEnd] = useState(false);
  const count = Math.min(
    Math.max(1, items.length),
    Math.max(1, Math.min(6, Math.floor(visibleCount) || 3)),
  );
  const move = useCallback(
    (index: number) => {
      const next = Math.max(0, Math.min(items.length - 1, index));
      region.current?.children[next]?.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
        block: "nearest",
        inline: "start",
      });
    },
    [items.length],
  );
  useEffect(() => {
    const track = region.current;
    function navigate(event: KeyboardEvent) {
      if (
        event.target !== track ||
        event.defaultPrevented ||
        !["ArrowLeft", "ArrowRight"].includes(event.key)
      )
        return;
      event.preventDefault();
      move(active + (event.key === "ArrowRight" ? 1 : -1));
    }
    const preventNativeDrag = (event: DragEvent) => event.preventDefault();
    track?.addEventListener("keydown", navigate);
    track?.addEventListener("dragstart", preventNativeDrag);
    return () => {
      track?.removeEventListener("keydown", navigate);
      track?.removeEventListener("dragstart", preventNativeDrag);
    };
  }, [active, move]);
  const syncActive = useCallback(() => {
    const track = region.current;
    const [first, second] = Array.from(track?.children ?? []) as HTMLElement[];
    if (!track || !first) return;
    setAtEnd(track.scrollLeft + track.clientWidth >= track.scrollWidth - 1);
    const step = second
      ? second.offsetLeft - first.offsetLeft
      : first.offsetWidth;
    setActive(
      Math.max(
        0,
        Math.min(items.length - 1, Math.round(track.scrollLeft / (step || 1))),
      ),
    );
  }, [items.length]);
  useEffect(() => {
    const track = region.current;
    if (!track) return;
    syncActive();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(syncActive);
    observer.observe(track);
    if (track.firstElementChild) observer.observe(track.firstElementChild);
    return () => observer.disconnect();
  }, [syncActive]);
  const down = (event: PointerEvent<HTMLDivElement>) => {
    drag.current = null;
    if (
      event.pointerType === "touch" ||
      event.button !== 0 ||
      (event.target as Element).closest(
        "a,button,input,select,textarea,[contenteditable],[role=button]",
      )
    )
      return;
    drag.current = {
      id: event.pointerId,
      x: event.clientX,
      scroll: region.current?.scrollLeft || 0,
    };
  };
  const pointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (drag.current?.id !== event.pointerId || !region.current) return;
    if (!(event.buttons & 1)) {
      drag.current = null;
      return;
    }
    if (
      Math.abs(event.clientX - drag.current.x) < 5 &&
      !region.current.hasPointerCapture(event.pointerId)
    )
      return;
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.setPointerCapture(event.pointerId);
      event.currentTarget.setAttribute("data-dragging", "");
    }
    region.current.scrollLeft =
      drag.current.scroll + drag.current.x - event.clientX;
  };
  const pointerUp = (event: PointerEvent<HTMLDivElement>) => {
    if (drag.current?.id !== event.pointerId) return;
    drag.current = null;
    event.currentTarget.removeAttribute("data-dragging");
    if (event.currentTarget.hasPointerCapture(event.pointerId))
      event.currentTarget.releasePointerCapture(event.pointerId);
  };
  return (
    <section className="ui-carousel" aria-label={title}>
      <header className="ui-carousel-head">
        <h2>{title}</h2>
        <div>
          <Button
            layout="icon"
            variant="outline"
            onClick={() => move(active - 1)}
            disabled={active === 0}
            aria-label="Card anterior"
          >
            <NavigationIcon direction="left" arrow />
          </Button>
          <Button
            layout="icon"
            variant="outline"
            onClick={() => move(active + 1)}
            disabled={!items.length || atEnd}
            aria-label="Próximo card"
          >
            <NavigationIcon direction="right" arrow />
          </Button>
        </div>
      </header>
      <div
        className="ui-carousel-track"
        style={{ "--wl-carousel-requested": count } as CSSProperties}
        ref={region}
        tabIndex={0}
        role="region"
        aria-label={`${title}, faixa de cards`}
        onPointerDown={down}
        onPointerMove={pointerMove}
        onPointerUp={pointerUp}
        onPointerCancel={pointerUp}
        onLostPointerCapture={pointerUp}
        onScroll={syncActive}
      >
        {items.map((item) => (
          <article className="ui-carousel-card" key={item.id}>
            <h3>{item.title}</h3>
            <p>{item.text}</p>
            <footer>{item.action}</footer>
          </article>
        ))}
      </div>
      {items.length > 0 && (
        <p role="status">
          Card {active + 1} de {items.length}
        </p>
      )}
    </section>
  );
}
export type DiagramNode = {
  id: string;
  title: string;
  x: number;
  y: number;
  description: string;
  kind?: "data";
};
export function Diagram({
  title,
  nodes,
  edges,
}: {
  title: string;
  nodes: DiagramNode[];
  edges: [string, string][];
}) {
  const byId = new Map(nodes.map((node) => [node.id, node]));
  const markerId = useId().replace(/:/g, "");
  return (
    <figure className="ui-diagram">
      <figcaption>{title}</figcaption>
      <div
        className="ui-diagram-scroll"
        role="region"
        tabIndex={0}
        aria-label={title}
      >
        <svg
          viewBox="0 0 800 550"
          width="800"
          height="550"
          role="img"
          aria-label={`${title}: ${nodes.length} nós e ${edges.length} conexões`}
        >
          <defs>
            <marker
              id={markerId}
              markerWidth="8"
              markerHeight="8"
              refX="7"
              refY="4"
              orient="auto"
            >
              <path d="M0 0 L8 4 L0 8 Z" fill="var(--wl-accent)" />
            </marker>
          </defs>
          {edges.map(([from, to]) => {
            const a = byId.get(from),
              b = byId.get(to);
            if (!a || !b) return null;
            const ax = a.x + 76,
              ay = a.y + 50,
              bx = b.x + 76,
              by = b.y;
            const mid = (ay + by) / 2;
            return (
              <path
                key={`${from}-${to}`}
                d={`M${ax} ${ay} V${mid} H${bx} V${by - 5}`}
                fill="none"
                stroke="var(--wl-accent)"
                strokeWidth="2"
                markerEnd={`url(#${markerId})`}
              />
            );
          })}
          {nodes.map((node) => (
            <g key={node.id}>
              <rect
                x={node.x}
                y={node.y}
                width="152"
                height="50"
                rx="8"
                fill={
                  node.kind === "data" ? "var(--wl-muted)" : "var(--wl-surface)"
                }
                stroke="var(--wl-border)"
                strokeWidth="2"
              />
              <text
                x={node.x + 76}
                y={node.y + 30}
                textAnchor="middle"
                fill="var(--wl-text)"
                fontSize="15"
                fontWeight="700"
              >
                {node.title}
              </text>
            </g>
          ))}
        </svg>
      </div>
      <ol className="ui-diagram-descriptions">
        {nodes.map((node) => (
          <li key={node.id}>
            <strong>{node.title}:</strong> {node.description}
          </li>
        ))}
      </ol>
      <p className="ui-diagram-connections">
        <strong>Conexões:</strong>{" "}
        {edges
          .map(
            ([from, to]) =>
              `${byId.get(from)?.title || from} → ${byId.get(to)?.title || to}`,
          )
          .join("; ") || "Nenhuma conexão."}
      </p>
    </figure>
  );
}
export function Comparison({
  vulnerable,
  secure,
}: {
  vulnerable: string;
  secure: string;
}) {
  const [checked, setChecked] = useState(false);
  return (
    <Surface title="Permissão para editar">
      <p>Simule a resposta da API ao tentar editar um fluxo.</p>
      <label className="ui-comparison-toggle">
        <input
          type="checkbox"
          checked={checked}
          onChange={(event) => setChecked(event.target.checked)}
        />{" "}
        Validar permissão no servidor
      </label>
      <div className="ui-comparison-result" data-secure={checked} role="status">
        <strong>{checked ? "Acesso verificado" : "Sem verificação"}</strong>
        <p>{checked ? secure : vulnerable}</p>
      </div>
      <p>O controle ilustra o conceito; não executa autorização real.</p>
    </Surface>
  );
}
