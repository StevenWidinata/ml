import { memo, type RefObject } from "react";
import styles from "./lamp-login.module.css";
import { boundaryPath, points } from "./wall-data";

type Props = {
  svg: RefObject<SVGSVGElement | null>;
  lamp: RefObject<SVGGElement | null>;
  chain: RefObject<SVGPathElement | null>;
  knob: RefObject<SVGGElement | null>;
};

/** A shade throws a hyperbola of light on the wall, above and below it. */
function scallop(vertex: number, direction: 1 | -1, spread: number, end: number) {
  const edge = Array.from({ length: 41 }, (_, i) => {
    const x = -640 + i * 32;
    const y = vertex + direction * (Math.sqrt(50 ** 2 + (x * spread) ** 2) - 50);
    return `${i ? "L" : "M"}${200 + x} ${y.toFixed(1)}`;
  }).join("");
  return `${edge}L840 ${end}L-440 ${end}Z`;
}

const pleats = Array.from({ length: 25 }, (_, i) => {
  const u = Math.sin(((i - 12) / 12) * 1.45);
  const top = 200 + u * 50;
  const bottom = 200 + u * 100;
  const sag = 1 - u * u;
  return `M${top.toFixed(1)} ${(92 + 4 * sag).toFixed(1)}L${bottom.toFixed(1)} ${(200 + 11 * sag).toFixed(1)}`;
}).join("");

const SHADE = "M150 92Q200 100 250 92L300 200Q200 222 100 200Z";

// Memoised: the chain and lamp are moved directly by PullChain, not by React.
export const LampScene = memo(function LampScene({ svg, lamp, chain, knob }: Props) {
  return (
    <svg ref={svg} viewBox="0 0 400 620" aria-hidden="true">
      <defs>
        <radialGradient id="reach" gradientUnits="userSpaceOnUse" cx="200" cy="170" r="640">
          <stop offset="0" stopColor="#fff" />
          <stop offset="0.4" stopColor="#fff" stopOpacity="0.55" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <mask id="lit-wall" maskUnits="userSpaceOnUse" x="-600" y="-300" width="2000" height="820">
          <rect x="-600" y="-300" width="2000" height="820" fill="url(#reach)" />
        </mask>
        <radialGradient id="above" gradientUnits="userSpaceOnUse" cx="200" cy="80" r="400">
          <stop offset="0" stopColor="#ffdca0" stopOpacity="0.72" />
          <stop offset="0.3" stopColor="#ffc277" stopOpacity="0.34" />
          <stop offset="0.65" stopColor="#f0a552" stopOpacity="0.1" />
          <stop offset="1" stopColor="#f0a552" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="below" gradientUnits="userSpaceOnUse" cx="200" cy="210" r="520">
          <stop offset="0" stopColor="#ffdca0" stopOpacity="0.62" />
          <stop offset="0.3" stopColor="#ffc277" stopOpacity="0.32" />
          <stop offset="0.7" stopColor="#f0a552" stopOpacity="0.1" />
          <stop offset="1" stopColor="#f0a552" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="pool">
          <stop offset="0" stopColor="#ffcf8a" stopOpacity="0.5" />
          <stop offset="0.45" stopColor="#f3ad5c" stopOpacity="0.2" />
          <stop offset="1" stopColor="#f3ad5c" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="brass" x1="0" x2="1">
          <stop offset="0" stopColor="#3d2c16" />
          <stop offset="0.28" stopColor="#c79a50" />
          <stop offset="0.4" stopColor="#f6dba2" />
          <stop offset="0.55" stopColor="#a87b38" />
          <stop offset="1" stopColor="#33240f" />
        </linearGradient>
        <linearGradient id="cloth-dark" x1="0" x2="1">
          <stop offset="0" stopColor="#1d1711" />
          <stop offset="0.35" stopColor="#4c3f30" />
          <stop offset="0.6" stopColor="#3d3226" />
          <stop offset="1" stopColor="#17120d" />
        </linearGradient>
        <radialGradient id="cloth-lit" gradientUnits="userSpaceOnUse" cx="200" cy="158" r="112">
          <stop offset="0" stopColor="#fff6df" />
          <stop offset="0.28" stopColor="#ffe2a9" />
          <stop offset="0.65" stopColor="#f6b767" />
          <stop offset="1" stopColor="#bd7430" />
        </radialGradient>
        <filter id="edge" x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation="11" />
        </filter>
        <filter id="halo" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="22" />
        </filter>
      </defs>

      <g className={styles.light}>
        <path d={scallop(78, -1, 1.35, -360)} fill="url(#above)" filter="url(#edge)" />
        <path d={scallop(216, 1, 1.15, 760)} fill="url(#below)" filter="url(#edge)" />
      </g>

      <g className={styles.wall} mask="url(#lit-wall)" stroke="#f4ead9" strokeWidth="1.6" fill="none">
        <path d={boundaryPath} stroke="#ffc873" strokeOpacity="0.7" strokeDasharray="9 8" />
        {points.map((p, i) =>
          p.above ? (
            <circle key={i} cx={p.x} cy={p.y} r="4" strokeOpacity="0.5" />
          ) : (
            <path key={i} d={`M${p.x - 3.6} ${p.y - 3.6}l7.2 7.2m0 -7.2l-7.2 7.2`} strokeOpacity="0.5" />
          ),
        )}
      </g>

      <ellipse className={styles.light} cx="200" cy="606" rx="330" ry="46" fill="url(#pool)" />
      <ellipse cx="200" cy="609" rx="92" ry="9" fill="#000" fillOpacity="0.55" />
      <path d="M126 604C126 596 160 591 200 591S274 596 274 604C274 610 126 610 126 604Z" fill="url(#brass)" />
      <ellipse cx="200" cy="594" rx="26" ry="4" fill="#e9c98c" fillOpacity="0.35" />

      <g ref={lamp}>
        <rect x="196.5" y="196" width="7" height="400" rx="1" fill="url(#brass)" />
        <rect x="192" y="224" width="16" height="7" rx="2" fill="url(#brass)" />
        <path d="M190 594Q196 578 196.5 566H203.5Q204 578 210 594Z" fill="url(#brass)" />

        <path className={styles.light} d={SHADE} fill="#ffb95e" fillOpacity="0.75" filter="url(#halo)" />
        <path d={SHADE} fill="url(#cloth-dark)" />
        <path className={styles.light} d={SHADE} fill="url(#cloth-lit)" />
        <path d={pleats} stroke="#3a2409" strokeOpacity="0.17" strokeWidth="1.3" />
        <path d="M150 92Q200 100 250 92" fill="none" stroke="url(#brass)" strokeWidth="4" strokeLinecap="round" />
        <path d="M100 200Q200 222 300 200" fill="none" stroke="url(#brass)" strokeWidth="4.5" strokeLinecap="round" />
        <path className={styles.light} d="M106 204Q200 225 294 204" fill="none" stroke="#fff1cf" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M197 92h6v-9a3 3 0 0 0-6 0z" fill="url(#brass)" />
      </g>

      {/* Round caps on zero-length dashes draw the beads. */}
      <path ref={chain} fill="none" stroke="#dcb26a" strokeWidth="3.4" strokeLinecap="round" strokeDasharray="0 4.7" />
      <g ref={knob}>
        <circle r="2.6" fill="#e2bd7a" />
        <path d="M-3 2.5H3L4 7Q9 14 8.5 25Q8 31 0 31Q-8 31 -8.5 25Q-9 14 -4 7Z" fill="url(#brass)" />
        <path d="M-8.4 23Q0 26.5 8.4 23" fill="none" stroke="#33240f" strokeOpacity="0.6" strokeWidth="1.1" />
      </g>
    </svg>
  );
});
