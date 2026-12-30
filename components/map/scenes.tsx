import type { ReactNode } from "react";

/* Scenery is pale and natural on purpose. Strong blue, orange, green and red have jobs elsewhere: see docs/design.md. */
export const tones = { sky: "#e6edea", hill: "#d3dfbe", grass: "#bccd9c", leaf: "#88a56c", leafDark: "#6d8b55", wood: "#b58b60", woodDark: "#8c6844", stone: "#d2cabb", stoneDark: "#a89f8f", water: "#c3dade", waterDark: "#9fc3ca", cream: "#fbf1da", sun: "#efd185", roof: "#a97b6a", ink: "#5a5663" };
const c = tones;

const Flower = ({ x, y, h, tone = c.sun }: { x: number; y: number; h: number; tone?: string }) => (
  <g>
    <path d={`M${x} ${y}v-${h}M${x} ${y - h * 0.35}q6 -1 8 -7`} stroke={c.leafDark} strokeWidth="2.5" fill="none" strokeLinecap="round" />
    {[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={x} cy={y - h - 5} r="3.8" fill={tone} transform={`rotate(${a} ${x} ${y - h})`} />)}
    <circle cx={x} cy={y - h} r="3.2" fill={c.woodDark} />
  </g>
);
/** A tree that splits in two at every branch, like the model. */
const Tree = ({ x, y, s }: { x: number; y: number; s: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0 0v-24M0-22-15-40M0-22 15-40M-15-39l-8-14M-15-39l7-14M15-39l-7-14M15-39l8-14" stroke={c.woodDark} strokeWidth="4.5" strokeLinecap="round" fill="none" />
    {[[-24, -56], [-8, -59], [8, -59], [24, -56]].map(([a, b], i) => <circle key={a} cx={a} cy={b} r="10.5" fill={i % 2 ? c.leafDark : c.leaf} />)}
  </g>
);
const Gear = ({ x, y, r, fill = c.stoneDark }: { x: number; y: number; r: number; fill?: string }) => (
  <g fill={fill}>
    {[0, 45, 90, 135].map((a) => <rect key={a} x={x - r * 0.2} y={y - r * 1.3} width={r * 0.4} height={r * 2.6} rx="1.5" transform={`rotate(${a} ${x} ${y})`} />)}
    <circle cx={x} cy={y} r={r} />
    <circle cx={x} cy={y} r={r * 0.4} fill={c.cream} />
  </g>
);
const Lantern = ({ x, y }: { x: number; y: number }) => (
  <g>
    <circle cx={x} cy={y} r="11" fill={c.sun} opacity="0.35" />
    <rect x={x - 5} y={y - 6} width="10" height="12" rx="3" fill={c.sun} stroke={c.woodDark} strokeWidth="1.8" />
  </g>
);
const Flag = ({ x, y }: { x: number; y: number }) => (
  <g>
    <path d={`M${x} ${y}v-24`} stroke={c.woodDark} strokeWidth="2.5" strokeLinecap="round" />
    <path d={`M${x} ${y - 24}h17l-5 5.5 5 5.5h-17Z`} fill={c.roof} />
  </g>
);
const Boat = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} strokeLinejoin="round" stroke={c.stoneDark} strokeWidth="1.4">
    <path d="M0-26 17-6H-17Z" fill="#fff" />
    <path d="M0-26V-6H-17Z" fill={c.cream} />
    <path d="M-28-9 0-5 28-9 17 6H-17Z" fill="#fff" />
  </g>
);
const Sign = ({ x, y, arms = 4 }: { x: number; y: number; arms?: number }) => (
  <g>
    <path d={`M${x} ${y}v-${arms * 13 + 16}`} stroke={c.woodDark} strokeWidth="5" strokeLinecap="round" />
    {Array.from({ length: arms }, (_, i) => {
      const top = y - 24 - i * 13, d = i % 2 ? -1 : 1;
      return <path key={i} d={`M${x - d * 6} ${top}h${d * 34}l${d * 7} 5l${d * -7} 5h${d * -34}Z`} fill={i % 2 ? c.cream : c.wood} stroke={c.woodDark} strokeWidth="1.4" strokeLinejoin="round" />;
    })}
  </g>
);
const Star = ({ x, y, r }: { x: number; y: number; r: number }) => <path d={`M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`} fill={c.sun} stroke={c.wood} strokeWidth="0.8" />;
const Water = ({ y }: { y: number }) => (
  <>
    <rect y={y} width="240" height={120 - y} fill={c.water} />
    {[[20, 9], [92, 15], [160, 8], [206, 17], [48, 22], [130, 26]].map(([x, d]) => <path key={x} d={`M${x} ${y + d}q5-3 10 0t10 0`} fill="none" stroke={c.waterDark} strokeWidth="2" strokeLinecap="round" />)}
  </>
);

const scenes: Record<string, { ground: string; scene: ReactNode; prop: ReactNode }> = {
  foundations: {
    ground: "#eef2de",
    scene: <>
      <circle cx="196" cy="36" r="14" fill={c.sun} />
      <path d="M0 78Q60 48 126 74T240 66V120H0Z" fill={c.hill} />
      <path d="M0 96Q80 78 150 94T240 90V120H0Z" fill={c.grass} />
      {[14, 24, 38, 46, 36, 22, 13].map((h, i) => <Flower key={i} x={42 + i * 22} y={104} h={h} tone={i % 2 ? c.cream : c.sun} />)}
    </>,
    prop: <><path d="M4 44h40" stroke={c.grass} strokeWidth="5" strokeLinecap="round" /><Flower x={16} y={43} h={18} /><Flower x={31} y={43} h={26} tone={c.cream} /></>,
  },
  "first-submission": {
    ground: "#e9f1f0",
    scene: <>
      <path d="M0 62Q30 46 74 62Z" fill={c.hill} /><path d="M150 62Q190 40 240 56V62Z" fill={c.hill} />
      <Water y={62} />
      {[22, 58, 94].map((x) => <rect key={x} x={x} y="80" width="7" height="32" fill={c.woodDark} />)}
      <rect y="75" width="112" height="9" rx="2" fill={c.wood} /><path d="M20 75v9M42 75v9M64 75v9M86 75v9" stroke={c.woodDark} strokeWidth="1.5" />
      <rect x="99" y="58" width="6" height="20" rx="2" fill={c.woodDark} />
      <Boat x={168} y={86} s={1.15} />
    </>,
    prop: <><path d="M2 42q6-4 11 0t11 0 11 0 11 0" stroke={c.waterDark} strokeWidth="3" fill="none" strokeLinecap="round" /><Boat x={24} y={34} s={0.7} /></>,
  },
  /* Five spans for five folds. The raised one is the fold kept aside. */
  validation: {
    ground: "#edf0ea",
    scene: <>
      <path d="M0 66Q14 52 34 66V120H0ZM240 62Q222 52 206 66V120H240Z" fill={c.hill} />
      <Water y={90} />
      {[0, 1, 2, 3, 4].map((i) => {
        const x = 22 + i * 40, y = i === 3 ? 42 : 56;
        return <g key={i}><path d={`M${x} ${y}h37v${104 - y}h-6v-18a12.5 14 0 0 0-25 0v18h-6Z`} fill={i === 3 ? c.sun : c.stone} stroke={c.stoneDark} strokeWidth="1.5" strokeLinejoin="round" /><path d={`M${x + 2} ${y + 7}h33`} stroke={c.stoneDark} strokeWidth="1.5" /></g>;
      })}
    </>,
    prop: <path d="M5 16h38v28h-7V34a12 11 0 0 0-24 0v10H5Z" fill={c.stone} stroke={c.stoneDark} strokeWidth="1.5" />,
  },
  "trees-and-boosting": {
    ground: "#e8efdc",
    scene: <>
      <path d="M0 72Q70 52 140 70T240 62V120H0Z" fill={c.hill} /><path d="M0 100Q90 88 240 98V120H0Z" fill={c.grass} />
      <Tree x={36} y={96} s={0.8} /><Tree x={206} y={97} s={0.85} /><Tree x={88} y={104} s={1.05} /><Tree x={150} y={106} s={1.2} />
    </>,
    prop: <Tree x={24} y={46} s={0.62} />,
  },
  features: {
    ground: "#f4ecd9",
    scene: <>
      <rect y="100" width="240" height="20" fill={c.stone} />
      <path d="M52 100V56l28-20v20l28-20v20l28-20v64Z" fill={c.cream} stroke={c.stoneDark} strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M50 57l30-22v21l28-21v21l29-21" fill="none" stroke={c.roof} strokeWidth="6" strokeLinejoin="round" strokeLinecap="round" />
      <rect x="64" y="72" width="22" height="28" rx="2" fill={c.woodDark} /><rect x="98" y="70" width="26" height="15" rx="2" fill={c.water} stroke={c.stoneDark} strokeWidth="1.5" />
      <Gear x={168} y={76} r={18} /><Gear x={198} y={54} r={11} fill={c.wood} />
      <rect x="150" y="100" width="62" height="6" rx="2" fill={c.woodDark} />
    </>,
    prop: <><Gear x={19} y={29} r={11} /><Gear x={37} y={15} r={6.5} fill={c.wood} /></>,
  },
  track: {
    ground: "#f1efdc",
    scene: <>
      <path d="M0 64Q60 50 120 62T240 58V120H0Z" fill={c.hill} />
      <path d="M96 120C104 96 60 78 6 72M110 120C114 92 84 72 66 61M130 120C126 92 156 72 176 60M144 120C136 96 180 80 236 74" fill="none" stroke={c.cream} strokeWidth="9" />
      <Sign x={120} y={104} />
    </>,
    prop: <g transform="translate(24 47) scale(.56)"><Sign x={0} y={0} arms={3} /></g>,
  },
  "neural-networks": {
    ground: "#f4f1e8",
    scene: <>
      <path d="M0 52Q50 96 120 100T240 44V120H0Z" fill={c.hill} /><path d="M0 92Q110 116 240 88V120H0Z" fill={c.grass} />
      <g stroke={c.stoneDark} strokeWidth="1.4">
        {[34, 58, 82].flatMap((a) => [24, 46, 68, 90].map((b) => <path key={`${a}${b}`} d={`M64 ${a}L120 ${b}`} />))}
        {[24, 46, 68, 90].flatMap((a) => [44, 72].map((b) => <path key={`r${a}${b}`} d={`M120 ${a}L176 ${b}`} />))}
      </g>
      {[34, 58, 82].map((y) => <Lantern key={y} x={64} y={y} />)}{[24, 46, 68, 90].map((y) => <Lantern key={y} x={120} y={y} />)}{[44, 72].map((y) => <Lantern key={y} x={176} y={y} />)}
    </>,
    prop: <><path d="M12 46V14q12-8 22 0" stroke={c.woodDark} strokeWidth="3" fill="none" strokeLinecap="round" /><Lantern x={34} y={22} /></>,
  },
  tuning: {
    ground: "#f1f2f0",
    scene: <>
      {[[34, 34, 7], [70, 22, 4], [210, 30, 6], [186, 58, 4], [52, 62, 4]].map(([x, y, r]) => <Star key={x} x={x} y={y} r={r} />)}
      <path d="M0 104Q70 72 124 78T240 100V120H0Z" fill={c.grass} />
      <rect x="86" y="62" width="68" height="30" fill={c.cream} stroke={c.stoneDark} strokeWidth="1.5" />
      <path d="m128 42 36-24 8 12-36 24Z" fill={c.woodDark} />
      <path d="M82 64a38 34 0 0 1 76 0Z" fill={c.stone} stroke={c.stoneDark} strokeWidth="1.5" /><path d="m126 33 15 7-5 24h-14Z" fill={c.ink} opacity="0.75" />
      <rect x="112" y="74" width="15" height="18" rx="2" fill={c.woodDark} />
    </>,
    prop: <><Star x={18} y={20} r={11} /><Star x={36} y={36} r={6} /></>,
  },
  ensembling: {
    ground: "#e9efe4",
    scene: <>
      <rect y="24" width="240" height="96" fill={c.hill} />
      <g fill="none" strokeLinecap="round" stroke={c.waterDark}><path d="M14 -10C32 54 96 50 122 78M122 -10C114 40 132 56 122 78M230 -10C212 54 148 50 122 78" strokeWidth="13" /><path d="M122 78C112 96 128 108 122 130" strokeWidth="32" /></g>
      <g fill="none" strokeLinecap="round" stroke={c.water}><path d="M14 -10C32 54 96 50 122 78M122 -10C114 40 132 56 122 78M230 -10C212 54 148 50 122 78" strokeWidth="9" /><path d="M122 78C112 96 128 108 122 130" strokeWidth="27" /></g>
      <Tree x={42} y={102} s={0.7} /><Tree x={200} y={104} s={0.75} /><Tree x={78} y={42} s={0.45} /><Tree x={166} y={42} s={0.45} />
    </>,
    prop: <path d="M6 6C10 24 24 20 24 34M42 6C38 24 24 20 24 34M24 32v12" stroke={c.waterDark} strokeWidth="6" fill="none" strokeLinecap="round" />,
  },
  "full-competition": {
    ground: "#efeee9",
    scene: <>
      <path d="M-6 120 52 50l40 44 14-14 40 40Z" fill={c.stone} /><path d="M150 120l46-60 52 60Z" fill={c.stone} />
      <path d="M54 120 126 32l72 88Z" fill={c.stoneDark} /><path d="M126 32 104 59l10 6 10-8 10 9 13-8Z" fill="#fff" />
      <path d="M112 120c-20-10 34-16 18-26s-8-12 0-20" stroke={c.cream} strokeWidth="4.5" fill="none" strokeLinecap="round" />
      <Flag x={126} y={34} />
    </>,
    prop: <><path d="M6 45 24 24l18 21Z" fill={c.stoneDark} /><Flag x={24} y={27} /></>,
  },
};

export const groundOf = (area: string) => scenes[area].ground;
export const Scene = ({ area, className }: { area: string; className?: string }) => (
  <svg viewBox="0 0 240 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className={`block ${className}`}>
    <rect width="240" height="120" fill={c.sky} />
    {scenes[area].scene}
  </svg>
);
export const Prop = ({ area, className }: { area: string; className?: string }) => <svg viewBox="0 0 48 48" aria-hidden="true" className={className}>{scenes[area].prop}</svg>;
