export type ChartPoint = { x: number; y: number };
export function chartScale(values: number[]) {
  const low = values.reduce((min, value) => Math.min(min, value), 0),
    high = values.reduce((max, value) => Math.max(max, value), 0);
  const span = high - low || 1;
  if (!Number.isFinite(span)) return { min: 0, max: 0, ticks: [] };
  const power = 10 ** Math.floor(Math.log10(span / 4));
  const step =
    ([1, 2, 2.5, 4, 5, 6, 8, 10].find((n) => n * power >= span / 4) ?? 10) *
    power;
  const min = Math.floor(low / step) * step;
  const max = high === low ? min + step * 4 : Math.ceil(high / step) * step;
  return {
    min,
    max,
    ticks: Array.from(
      { length: Math.round((max - min) / step) + 1 },
      (_, i) => min + i * step,
    ),
  };
}
export function curvePath(points: ChartPoint[]) {
  if (!points.length) return "";
  const slopes = points
    .slice(1)
    .map(
      (point, i) =>
        (point.y - (points[i]?.y ?? point.y)) /
        (point.x - (points[i]?.x ?? point.x)),
    );
  const tangent = (i: number) => {
    if (!i) return slopes[0] ?? 0;
    if (i === points.length - 1) return slopes[i - 1] ?? 0;
    const a = slopes[i - 1] ?? 0,
      b = slopes[i] ?? 0;
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  };
  const first = points[0];
  if (!first) return "";
  return (
    `M${first.x},${first.y}` +
    points
      .slice(1)
      .map((point, index) => {
        const previous = points[index] ?? point,
          delta = (point.x - previous.x) / 3;
        const clamp = (value: number) =>
          Math.max(
            Math.min(previous.y, point.y),
            Math.min(Math.max(previous.y, point.y), value),
          );
        return ` C${previous.x + delta},${clamp(previous.y + tangent(index) * delta)} ${point.x - delta},${clamp(point.y - tangent(index + 1) * delta)} ${point.x},${point.y}`;
      })
      .join("")
  );
}
