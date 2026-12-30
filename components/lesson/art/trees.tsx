import type { ReactNode } from "react";
import { tones as c } from "@/components/map/scenes";
import { Card, Glass, Ground, Stall, Table, Text, Tree } from "./props";

const cloud = <g fill="#fff"><circle cx="172" cy="32" r="13" /><circle cx="190" cy="26" r="16" /><circle cx="208" cy="33" r="12" /><rect x="164" y="32" width="50" height="13" rx="6" /></g>;
const Page = ({ x, text, turn = 0 }: { x: number; text: string; turn?: number }) => <Card x={x} y={58} turn={turn} w={52} h={46}><path d="M-26-22h52v11h-52Z" fill={c.roof} /><Text x={0} y={14} size={17}>{text}</Text></Card>;

export const treesArt: Record<string, ReactNode> = {
  "decision-tree": <>
    <Ground /><circle cx="42" cy="30" r="14" fill={c.sun} />{cloud}<path d="M176 54l-4 11M190 54l-4 11M204 54l-4 11" stroke={c.waterDark} strokeWidth="3" strokeLinecap="round" />
    <circle cx="92" cy="92" r="15" fill="#fff" stroke={c.ink} strokeWidth="2" /><path d="m92 84 8 6-3 9H87l-3-9Z" fill={c.ink} /><Text x={132} y={72} size={36}>?</Text>
  </>,
  "random-forest": <>
    <Table /><path d="M120 34q2-12 12-14" fill="none" stroke={c.leafDark} strokeWidth="6" strokeLinecap="round" /><ellipse cx="88" cy="62" rx="26" ry="28" fill="#c98f52" /><ellipse cx="152" cy="62" rx="26" ry="28" fill="#c98f52" /><ellipse cx="104" cy="62" rx="26" ry="31" fill="#d9a05f" /><ellipse cx="136" cy="62" rx="26" ry="31" fill="#d9a05f" /><ellipse cx="120" cy="62" rx="22" ry="32" fill="#e5b173" />
    {[[30, 40, "44"], [34, 74, "58"], [210, 36, "52"], [206, 70, "38"]].map(([x, y, n]) => <Card key={n} x={+x} y={+y} w={38} h={24}><Text x={0} y={6}>{n}</Text></Card>)}
  </>,
  "gradient-boosting": <>
    <Table />{[0, 1, 2, 3].map((i) => <g key={i}><rect x={30 + i * 46} y={74 - i * 14} width="46" height={16 + i * 14} fill={i % 2 ? c.stone : c.cream} stroke={c.stoneDark} strokeWidth="1.5" /></g>)}
    <Glass x={184} y={6} s={1.05} /><path d="M52 60q10-22 24-10m2 0q12-24 24-8m2 0q12-24 24-8" fill="none" stroke={c.woodDark} strokeWidth="2.5" strokeDasharray="1 6" strokeLinecap="round" /><circle cx="46" cy="66" r="7" fill={c.roof} />
  </>,
  lightgbm: <>
    <Table /><path d="M20 34h200" stroke={c.woodDark} strokeWidth="5" /><rect x="150" y="14" width="20" height="18" rx="3" fill={c.roof} /><rect x="176" y="8" width="14" height="24" rx="3" fill={c.leaf} />
    {[26, 32, 37, 43, 50, 56, 62, 70].map((h, i) => <g key={i}><rect x={24 + i * 25} y={90 - h + 12} width="14" height={h - 12} rx="5" fill={i > 4 ? "#c98f52" : c.waterDark} /><circle cx={31 + i * 25} cy={90 - h + 6} r="7" fill={c.cream} stroke={c.woodDark} strokeWidth="1.5" /></g>)}
  </>,
  xgboost: <><Table /><Page x={60} text="+6" turn={-4} /><Page x={122} text="+6" turn={3} /><Glass x={170} y={50} s={1.6} /><Text x={214} y={52} size={34}>?</Text></>,
  catboost: <><Ground /><Stall x={48} y={96} letter="A" /><Stall x={120} y={96} letter="B" fill={c.leafDark} /><Stall x={192} y={96} letter="C" fill={c.sun} /></>,
  "extra-trees": <><Ground /><Tree x={34} y={92} s={1.1} /><Tree x={76} y={98} s={0.85} /><Tree x={116} y={90} s={1.25} /><Tree x={160} y={98} s={0.9} /><Tree x={204} y={93} s={1.15} /></>,
  adaboost: <>
    <Table />{[["rumah", 46, 60, -5], ["kursi", 112, 60, 3]].map(([w, x, y, t]) => <Card key={w} x={+x} y={+y} turn={+t} w={58} h={34}><Text x={0} y={6} size={15}>{w}</Text></Card>)}
    <Card x={186} y={54} turn={-3} w={76} h={50}><Text x={0} y={2} size={20}>sepeda</Text><path d="M-30 13q7-6 14 0t14 0 14 0 14 0" fill="none" stroke={c.roof} strokeWidth="3" strokeLinecap="round" /></Card>
  </>,
};
