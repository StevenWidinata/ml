export type Pose = "walk" | "point" | "think" | "happy" | "sleep";

const skin = "#7d8798", shade = "#626c7d", light = "#97a1b0", horn = "#f8ebca", hornEdge = "#a98f58", ink = "#2b2a33";
const leg = (x: number, y: number, turn: number, fill: string, long = 26) => (
  <g transform={`rotate(${turn} ${x + 6} ${y})`}>
    <rect x={x} y={y} width="13" height={long} rx="5.5" fill={fill} />
    <path d={`M${x + 7} ${y + long - 1.5}h5`} stroke={light} strokeWidth="2.5" strokeLinecap="round" />
  </g>
);

/** Baku, the guide. Only shown beside a message, so it is hidden from screen readers. Faces right. */
export function Baku({ pose, flip, className = "w-20" }: { pose: Pose; flip?: boolean; className?: string }) {
  const lying = pose === "sleep", up = pose === "happy";
  const legs = {
    walk: [[22, 16], [34, -14], [58, 18], [68, -16]],
    point: [[22, 0], [34, 0], [56, 0]],
    think: [[22, 0], [34, 0], [58, 0], [68, 0]],
    happy: [[22, 12], [34, 12], [60, -48], [70, -66]],
    sleep: [],
  }[pose];
  return (
    <svg viewBox="0 0 132 104" aria-hidden="true" className={`block h-auto shrink-0 ${flip ? "-scale-x-100" : ""} ${className}`}>
      <ellipse cx="60" cy="98" rx="44" ry="4" fill={ink} opacity="0.12" />
      <g transform={lying ? "translate(0 17)" : up ? "rotate(-13 28 92)" : undefined}>
        <path d="M17 50C9 50 7 58 9 65" fill="none" stroke={shade} strokeWidth="4" strokeLinecap="round" />
        {legs.map(([x, turn], i) => i % 2 === 1 && <g key={x}>{leg(x, 66, turn, shade)}</g>)}
        <path d="M15 57C15 37 31 29 48 30c10 0 18 2 26 6 10 5 13 14 12 24-1 12-10 20-26 20H36C22 80 15 71 15 57Z" fill={skin} />
        <path d="M22 70c8 7 40 8 56 0-3 7-9 10-18 10H36c-7 0-11-4-14-10Z" fill={light} opacity="0.55" />
        {legs.map(([x, turn], i) => i % 2 === 0 && <g key={x}>{leg(x, 66, turn, skin)}</g>)}
        {lying && <><rect x="24" y="71" width="24" height="10" rx="5" fill={shade} /><rect x="62" y="71" width="26" height="10" rx="5" fill={shade} /></>}
        {/* The backpack carries the map. */}
        <g>
          <rect x="25" y="13" width="34" height="9" rx="4.5" fill="#fffaf0" stroke={hornEdge} strokeWidth="1.5" />
          <path d="M53 14v7" stroke={hornEdge} strokeWidth="1.5" />
          <rect x="27" y="20" width="29" height="24" rx="7" fill="#a3764c" />
          <path d="M27 30h29" stroke="#7f5835" strokeWidth="2.5" />
          <rect x="38" y="27" width="7" height="7" rx="1.5" fill={horn} />
          <path d="M54 34c6 10 6 28 1 44" fill="none" stroke="#7f5835" strokeWidth="4" strokeLinecap="round" />
        </g>
        <g transform={pose === "think" || pose === "point" ? "rotate(-14 78 54)" : lying ? "translate(2 11) rotate(9 78 54)" : undefined}>
          <path d="M69 36c-4-9-1-15 4-16 4 2 7 9 5 17Z" fill={shade} />
          <path d="M66 50c0-11 9-17 20-16 8 1 12 6 18 9 9 3 14 8 13 16-1 8-8 11-17 11H84c-11 0-18-8-18-20Z" fill={skin} />
          <path d="M99 70c10 1 18-3 18-11 0-3-1-5-2-7-9 1-16 8-16 18Z" fill={light} opacity="0.7" />
          <path d="M80 36c-3-10 0-17 6-19 4 3 6 10 3 18Z" fill={skin} />
          <path d="M82.5 34c-1-6 0-10 3-12 2 3 2.5 7 1 12Z" fill="#c9a9a2" />
          <path d="M94 38c0-6 1-10 4-13 3 4 5 9 5 17Z" fill={horn} stroke={hornEdge} strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M104 44c6-7 8-15 7-26 8 8 11 20 6 33-5 0-9-3-13-7Z" fill={horn} stroke={hornEdge} strokeWidth="1.5" strokeLinejoin="round" />
          <ellipse cx="112" cy="57" rx="1.8" ry="2.3" fill={shade} />
          <path d={up || pose === "point" ? "M98 62c3 5 9 5 13 2" : "M99 64c4 2 8 2 11 0"} fill="none" stroke={ink} strokeWidth="2" strokeLinecap="round" />
          {up || lying ? (
            <path d={up ? "M86 51q4-6 8 0" : "M86 49q4 5 8 0"} fill="none" stroke={ink} strokeWidth="2.5" strokeLinecap="round" />
          ) : (
            <>
              <circle cx="90" cy="49" r="4.6" fill="#fff" />
              <circle cx={pose === "think" ? 91 : 91.5} cy={pose === "think" ? 47 : 49.5} r="2.9" fill={ink} />
            </>
          )}
        </g>
      </g>
      {pose === "point" && leg(68, 73, -72, shade, 38)}
      {lying && <path d="M104 34h8l-8 9h8M117 18h10l-10 11h10" fill="none" stroke={shade} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />}
      {pose === "think" && <g fill={light}><circle cx="68" cy="12" r="2.5" /><circle cx="75" cy="4.5" r="3.8" /></g>}
    </svg>
  );
}
