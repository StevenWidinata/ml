/**
 * The rejected password lands on the field's bottom line, hops once, sinks deep
 * and is flung off the page. Only dots are drawn, never the typed characters.
 */
const LAND = 0.16;
const HOP = 0.4;
const SINK = 0.18;
const RELEASE = LAND + HOP + SINK;
const END = RELEASE + 1.5;
const GRAVITY = 2300;
const MAX_DOTS = 26;

const easeOut = (t: number) => 1 - (1 - t) ** 3;

export function drawLine(path: SVGPathElement, width: number, sag: number) {
  path.setAttribute("d", `M0 1 Q${width / 2} ${1 + sag * 2} ${width} 1`);
}

function sagAt(t: number) {
  if (t < LAND) return 16 * easeOut(t / LAND);
  if (t < LAND + HOP) {
    const s = t - LAND;
    return 16 * Math.exp(-9 * s) * Math.cos(26 * s);
  }
  if (t < RELEASE) return 58 * easeOut((t - LAND - HOP) / SINK);
  const s = t - RELEASE;
  return 58 * Math.exp(-6 * s) * Math.cos(30 * s);
}

export function fling(field: HTMLElement, path: SVGPathElement, characters: number) {
  const box = field.getBoundingClientRect();
  const count = Math.min(characters, MAX_DOTS);
  const layer = document.createElement("div");
  layer.setAttribute("aria-hidden", "true");
  layer.dataset.flying = "true";
  layer.style.cssText = "position:fixed;inset:0;overflow:hidden;pointer-events:none;z-index:50";
  const size = 9;
  const startY = box.top + box.height / 2 - size / 2;
  const floor = box.bottom - size;

  const dots = Array.from({ length: count }, (_, i) => {
    const node = document.createElement("span");
    node.style.cssText = `position:absolute;left:0;top:0;width:${size}px;height:${size}px;border-radius:50%;background:var(--color-paper);will-change:transform`;
    layer.append(node);
    const x = Math.min(box.left + 16 + i * 12, box.right - 20);
    const u = (x + size / 2 - box.left) / box.width;
    return {
      node,
      x,
      dip: 4 * u * (1 - u),
      hop: 34 + Math.random() * 30,
      vx: (u - 0.5) * 900 + (Math.random() - 0.5) * 420,
      vy: -(880 + Math.random() * 620),
    };
  });
  document.body.append(layer);

  return new Promise<void>((resolve) => {
    let start = 0;
    function frame(now: number) {
      start ||= now;
      const t = (now - start) / 1000;
      const sag = sagAt(t);
      drawLine(path, box.width, t > END ? 0 : sag);
      for (const dot of dots) {
        const line = floor + sag * dot.dip;
        let x = dot.x;
        let y: number;
        if (t < LAND) y = startY + (line - startY) * (t / LAND) ** 2;
        else if (t < LAND + HOP) {
          const p = (t - LAND) / HOP;
          y = floor - dot.hop * 4 * p * (1 - p);
        } else if (t < RELEASE) y = line;
        else {
          const s = t - RELEASE;
          x += dot.vx * s;
          y = floor + 58 * dot.dip + dot.vy * s + (GRAVITY * s * s) / 2;
        }
        dot.node.style.transform = `translate3d(${x}px,${y}px,0)`;
      }
      if (t < END) return requestAnimationFrame(frame);
      layer.remove();
      resolve();
    }
    requestAnimationFrame(frame);
  });
}
