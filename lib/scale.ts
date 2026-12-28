/** Round axis marks that cover the values. */
export function scale(values: number[], count = 5) {
  const lo = Math.min(...values), hi = Math.max(...values), rough = (hi - lo || 0.01) / (count - 1);
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * power).find((s) => s >= rough)!;
  const digits = Math.max(0, Math.ceil(-Math.log10(step)) + 1);
  const ticks: number[] = [];
  for (let v = Math.floor(lo / step + 1e-9) * step; ; v += step) {
    ticks.push(+v.toFixed(digits));
    if (v >= hi - step * 1e-6) break;
  }
  return { ticks, range: [ticks[0], ticks[ticks.length - 1]] as [number, number] };
}
