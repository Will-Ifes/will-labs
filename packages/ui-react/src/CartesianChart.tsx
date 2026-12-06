import { useCallback, useId, useRef, useState, type ReactNode } from "react";
import { Popover } from "./overlays";
import { Banner } from "./Banner";
import { EmptyState } from "./EmptyState";
import { LoadingState } from "./feedback";
import { chartScale, curvePath } from "./chart-geometry";

export type ChartDatum = {
  id: string;
  label: string;
  values: Record<string, number>;
  details?: { label: string; value: string }[];
};
export type ChartSeries = {
  key: string;
  label: string;
  tone?: "accent" | "warning" | "info" | "danger" | "success";
  fill?: boolean;
  strokeWidth?: number;
};
export type CartesianChartProps = {
  label: string;
  kind: "area" | "bar";
  data: ChartDatum[];
  series: ChartSeries[];
  height?: number;
  formatValue?: (value: number) => string;
  formatAxis?: (value: number) => string;
  showLegend?: boolean;
  loading?: boolean;
  error?: string;
  renderDetails?: (datum: ChartDatum) => ReactNode;
};
const defaultFormat = (value: number) =>
  new Intl.NumberFormat("pt-BR").format(value);
export function CartesianChart({
  label,
  kind,
  data,
  series,
  height = 253,
  formatValue = defaultFormat,
  formatAxis = defaultFormat,
  showLegend = true,
  loading = false,
  error,
  renderDetails,
}: CartesianChartProps) {
  const root = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(640);
  const [pinned, setPinned] = useState<number | null>(null);
  const anchor = useRef<HTMLElement | SVGElement | null>(null);
  const restoring = useRef(false);
  const [selected, setSelected] = useState<number | null>(null);
  const id = useId();
  const measure = useCallback((element: HTMLDivElement | null) => {
    root.current = element;
    if (!element) return;
    const resize = () => {
      const next = Math.round(element.getBoundingClientRect().width);
      if (next > 0) setWidth(next);
    };
    resize();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  const values = data.flatMap((row) =>
    series.map((item) => row.values[item.key] ?? NaN),
  );
  const invalid =
    values.some(
      (value) => typeof value !== "number" || !Number.isFinite(value),
    ) ||
    !series.length ||
    new Set(series.map((item) => item.key)).size !== series.length ||
    new Set(data.map((row) => row.id)).size !== data.length;
  if (loading) return <LoadingState label={`Carregando ${label}`} lines={3} />;
  if (error || invalid)
    return (
      <Banner kind="danger" title="Não foi possível exibir o gráfico.">
        {error || "Revise os dados e as séries informadas."}
      </Banner>
    );
  if (!data.length)
    return <EmptyState title="Nenhum dado para exibir." description={label} />;
  const scale = chartScale(values);
  if (!Number.isFinite(scale.max - scale.min) || scale.max <= scale.min)
    return (
      <Banner kind="danger" title="Não foi possível exibir o gráfico.">
        Os valores excedem a escala disponível.
      </Banner>
    );
  const chartHeight = Math.max(160, height);
  const left = kind === "bar" ? 68 : 52,
    right = 14,
    top = 10,
    bottom = 30;
  const plotWidth = Math.max(1, width - left - right),
    plotHeight = chartHeight - top - bottom;
  const x = (index: number) =>
    left +
    (data.length === 1
      ? plotWidth / 2
      : (index * plotWidth) / (data.length - 1));
  const y = (value: number) =>
    top + (plotHeight * (scale.max - value)) / (scale.max - scale.min);
  const barX = (value: number) =>
    left + (plotWidth * (value - scale.min)) / (scale.max - scale.min);
  const band = plotHeight / data.length;
  const activeIndex =
    selected === null ? null : Math.max(0, Math.min(data.length - 1, selected));
  const pinnedDatum = pinned === null ? undefined : data[pinned];
  const active = activeIndex === null ? undefined : data[activeIndex];
  const tone = (item: ChartSeries) => `var(--wl-${item.tone ?? "accent"})`;
  const indexAt = (event: {
    clientX: number;
    clientY: number;
    currentTarget: Element;
  }) => {
    const svg = event.currentTarget.matches("svg")
      ? event.currentTarget
      : event.currentTarget.querySelector("svg");
    const box = svg?.getBoundingClientRect();
    if (!box) return 0;
    const coordinate =
      kind === "area"
        ? ((event.clientX - box.left) * width) / box.width - left
        : ((event.clientY - box.top) * chartHeight) / box.height - top;
    const index =
      kind === "area"
        ? Math.round((coordinate / plotWidth) * (data.length - 1))
        : Math.floor(coordinate / band);
    return Math.max(0, Math.min(data.length - 1, index));
  };
  const labelStep = Math.max(
    1,
    Math.ceil(data.length / Math.max(2, Math.floor(plotWidth / 80))),
  );
  return (
    <div
      ref={measure}
      className="wl-react-chart"
      role="slider"
      aria-valuemin={0}
      aria-valuemax={data.length - 1}
      aria-valuenow={activeIndex ?? 0}
      aria-valuetext={`${(active ?? data[0])?.label ?? ""}; ${series.map((item) => `${item.label}: ${formatValue((active ?? data[0])?.values[item.key] ?? 0)}`).join("; ")}`}
      aria-label={label}
      tabIndex={0}
      aria-describedby={`${id}-instructions${active ? ` ${id}-tooltip` : ""}`}
      onFocus={(event) => {
        if (event.target === event.currentTarget) {
          if (restoring.current) {
            restoring.current = false;
            return;
          }
          setSelected(0);
        }
      }}
      onBlur={() => {
        if (pinned === null) setSelected(null);
      }}
      onPointerLeave={() => {
        if (document.activeElement !== root.current) setSelected(null);
      }}
      onClick={(event) => {
        const svg = (event.target as Element).closest("svg");
        if (svg?.parentElement !== root.current) return;
        anchor.current =
          event.target instanceof SVGElement ? event.target : root.current;
        const index = indexAt(event);
        setSelected(index);
        setPinned(index);
      }}
      onKeyDown={(event) => {
        if (
          (event.key === "Enter" || event.key === " ") &&
          event.target === event.currentTarget
        ) {
          event.preventDefault();
          anchor.current = root.current;
          setPinned(activeIndex ?? 0);
          return;
        }
        if (event.key === "Escape") {
          setSelected(null);
          setPinned(null);
          return;
        }
        if (
          ![
            "ArrowLeft",
            "ArrowRight",
            "ArrowUp",
            "ArrowDown",
            "Home",
            "End",
          ].includes(event.key)
        )
          return;
        event.preventDefault();
        const next =
          event.key === "Home"
            ? 0
            : event.key === "End"
              ? data.length - 1
              : (activeIndex ?? 0) +
                (["ArrowLeft", "ArrowUp"].includes(event.key) ? -1 : 1);
        setSelected(Math.max(0, Math.min(data.length - 1, next)));
      }}
    >
      <span className="ui-visually-hidden" id={`${id}-instructions`}>
        Use as setas para consultar os valores; Home e End vão ao início e ao
        fim. Enter abre os detalhes; Escape fecha a consulta.
      </span>
      <svg
        width="100%"
        height={chartHeight}
        viewBox={`0 0 ${width} ${chartHeight}`}
        role="img"
        aria-labelledby={`${id}-title`}
        onPointerMove={(event) => {
          if (pinned === null) setSelected(indexAt(event));
        }}
      >
        <title id={`${id}-title`}>
          {label}: {data.length} intervalos;{" "}
          {series.map((item) => item.label).join(", ")}
        </title>
        {kind === "area" ? (
          <>
            {scale.ticks.map((tick) => (
              <g key={tick}>
                <line
                  x1={left}
                  x2={width - right}
                  y1={y(tick)}
                  y2={y(tick)}
                  className="wl-react-chart-grid"
                />
                <text x={left - 8} y={y(tick) + 4} textAnchor="end">
                  {formatAxis(tick)}
                </text>
              </g>
            ))}
            {data.map(
              (row, i) =>
                (i % labelStep === 0 || i === data.length - 1) && (
                  <text
                    key={row.id}
                    x={x(i)}
                    y={chartHeight - 12}
                    textAnchor="middle"
                  >
                    {row.label}
                  </text>
                ),
            )}
            {series.map((item, seriesIndex) => {
              const points = data.map((row, i) => ({
                x: x(i),
                y: y(row.values[item.key] ?? NaN),
              }));
              const first = points[0],
                last = points.at(-1);
              if (!first || !last) return null;
              const path = curvePath(points),
                gradient = `${id}-fill-${seriesIndex}`;
              return (
                <g key={item.key}>
                  {item.fill && (
                    <>
                      <defs>
                        <linearGradient
                          id={gradient}
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop stopColor={tone(item)} stopOpacity={0.23} />
                          <stop
                            offset="100%"
                            stopColor={tone(item)}
                            stopOpacity={0.015}
                          />
                        </linearGradient>
                      </defs>
                      <path
                        d={`${path} L${last.x},${y(0)} L${first.x},${y(0)} Z`}
                        fill={`url(#${gradient})`}
                      />
                    </>
                  )}
                  <path
                    data-series={item.key}
                    d={path}
                    fill="none"
                    stroke={tone(item)}
                    strokeWidth={item.strokeWidth ?? 2}
                  />
                  {points.length === 1 && (
                    <circle cx={first.x} cy={first.y} r={3} fill={tone(item)} />
                  )}
                </g>
              );
            })}
            {activeIndex !== null && (
              <line
                x1={x(activeIndex)}
                x2={x(activeIndex)}
                y1={top}
                y2={top + plotHeight}
                className="wl-react-chart-cursor"
              />
            )}
          </>
        ) : (
          <>
            {scale.ticks.map((tick) => (
              <g key={tick}>
                <line
                  x1={barX(tick)}
                  x2={barX(tick)}
                  y1={top}
                  y2={top + plotHeight}
                  className="wl-react-chart-grid"
                />
                <text x={barX(tick)} y={chartHeight - 12} textAnchor="middle">
                  {formatAxis(tick)}
                </text>
              </g>
            ))}
            {data.map((row, i) => (
              <g key={row.id}>
                <text
                  x={left - 8}
                  y={top + band * (i + 0.5) + 4}
                  textAnchor="end"
                >
                  {row.label}
                </text>
                {series.map((item, j) => {
                  const value = row.values[item.key] ?? NaN,
                    barHeight = Math.max(
                      1,
                      Math.min(18, band / series.length - 4),
                    );
                  return (
                    <rect
                      key={item.key}
                      data-series={item.key}
                      data-value={value}
                      x={Math.min(barX(0), barX(value))}
                      y={
                        top +
                        band * (i + 0.5) +
                        (j - (series.length - 1) / 2) * (barHeight + 3) -
                        barHeight / 2
                      }
                      width={Math.abs(barX(value) - barX(0))}
                      height={barHeight}
                      rx={5}
                      fill={tone(item)}
                      opacity={
                        activeIndex === null || activeIndex === i ? 1 : 0.65
                      }
                    />
                  );
                })}
              </g>
            ))}
          </>
        )}
      </svg>
      {showLegend && (
        <div className="wl-react-chart-legend">
          {series.map((item) => (
            <span key={item.key}>
              <i style={{ background: tone(item) }} />
              {item.label}
            </span>
          ))}
        </div>
      )}
      {active && pinned === null && (
        <div
          id={`${id}-tooltip`}
          role="tooltip"
          className="wl-react-chart-tooltip"
        >
          <strong>{active.label}</strong>
          {series.map((item) => (
            <span key={item.key}>
              <i style={{ background: tone(item) }} />
              {item.label}: <b>{formatValue(active.values[item.key] ?? NaN)}</b>
            </span>
          ))}
        </div>
      )}
      {pinnedDatum && (
        <Popover
          open
          anchorRef={anchor}
          title={`${label} · ${pinnedDatum.label}`}
          onClose={(returnFocus) => {
            restoring.current = returnFocus;
            setPinned(null);
            setSelected(null);
            if (returnFocus) root.current?.focus({ preventScroll: true });
          }}
        >
          <div className="wl-react-chart-details">
            <dl>
              {series.map((item) => (
                <div key={item.key}>
                  <dt>{item.label}</dt>
                  <dd>{formatValue(pinnedDatum.values[item.key] ?? 0)}</dd>
                </div>
              ))}
              {pinnedDatum.details?.map((item) => (
                <div key={item.label}>
                  <dt>{item.label}</dt>
                  <dd>{item.value}</dd>
                </div>
              ))}
            </dl>
            {renderDetails?.(pinnedDatum)}
          </div>
        </Popover>
      )}
    </div>
  );
}
