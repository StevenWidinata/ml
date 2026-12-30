import type { ReactNode } from "react";
import { tones as c } from "@/components/map/scenes";
import { Card, Table, Text } from "./props";

const cat = <path d="M-9-8l4 4h10l4-4v13q-9 8-18 0Z" fill={c.sun} stroke={c.woodDark} strokeWidth="1.5" strokeLinejoin="round" />;
const dog = <path d="M-7-6q7-5 14 0v11q-7 5-14 0ZM-7-6q-6 2-4 10M7-6q6 2 4 10" fill={c.wood} stroke={c.woodDark} strokeWidth="1.5" strokeLinejoin="round" />;

export const validationArt: Record<string, ReactNode> = {
  "k-fold": <>
    <Table />
    <path d="M58 26v-9" stroke={c.ink} strokeWidth="3" /><circle cx="58" cy="14" r="4" fill={c.roof} /><rect x="32" y="26" width="52" height="38" rx="9" fill="#fff" stroke={c.ink} strokeWidth="2" /><circle cx="47" cy="43" r="4.5" fill={c.ink} /><circle cx="69" cy="43" r="4.5" fill={c.ink} /><path d="M50 54h16" stroke={c.ink} strokeWidth="2.5" strokeLinecap="round" /><rect x="40" y="67" width="36" height="23" rx="5" fill={c.stone} stroke={c.ink} strokeWidth="2" /><path d="M76 74l18-7" stroke={c.ink} strokeWidth="4" strokeLinecap="round" />
    <Card x={112} y={62} turn={-9}>{cat}</Card><Card x={152} y={64} turn={4}>{dog}</Card><Card x={194} y={62} turn={10}><Text x={0} y={7} size={20}>?</Text></Card>
  </>,
  "group-folds": <>
    <Table />
    <rect x="94" y="16" width="52" height="84" rx="9" fill={c.ink} /><rect x="99" y="24" width="42" height="64" rx="3" fill="#fff" />
    {[8, 18, 28, 14, 22].map((h, i) => <path key={i} d={`M${106 + i * 7} ${56 - h / 2}v${h}`} stroke={c.roof} strokeWidth="4" strokeLinecap="round" />)}
    {[[14, "zzz"], [172, "?"]].map(([x, t]) => <g key={t} transform={`translate(${x} 26)`}><path d="M10 0h34q10 0 10 10v12q0 10-10 10H32l-5 9-5-9H10Q0 32 0 22V10Q0 0 10 0Z" fill="#fff" stroke={c.stoneDark} strokeWidth="1.5" /><Text x={27} y={22}>{t}</Text></g>)}
  </>,
  "time-splits": <>
    <Table />
    {[[44, 18], [94, 32], [144, 48]].map(([x, h]) => <g key={x}><path d={`M${x} 74v-${h}`} stroke={c.leafDark} strokeWidth="4" strokeLinecap="round" /><path d={`M${x} ${74 - h + 6}q-15-2-15-13 14 0 15 13ZM${x} ${74 - h + 2}q15-2 15-13-14 0-15 13Z`} fill={c.leaf} /><path d={`M${x - 15} 72h30l-4 20h-22Z`} fill={c.roof} /></g>)}
    <path d="M181 72h30l-4 20h-22Z" fill={c.roof} opacity="0.5" /><Text x={196} y={62} size={30}>?</Text>
  </>,
  leakage: <>
    <Table />
    <path d="M34 48h62v42H34Z" fill="#d9b98c" stroke={c.woodDark} strokeWidth="1.8" /><path d="M58 48h14v42H58Z" fill={c.cream} /><path d="M112 60h42v30h-42Z" fill="#d9b98c" stroke={c.woodDark} strokeWidth="1.8" /><path d="M128 60h10v30h-10Z" fill={c.cream} />
    <g transform="rotate(-6 194 58)"><path d="M166 40h56v38h-56Z" fill="#fff" stroke={c.stoneDark} strokeWidth="1.8" /><path d="m166 40 28 21 28-21" fill="none" stroke={c.stoneDark} strokeWidth="1.8" /><path d="M194 74c-9-6-10-14-4-14 3 0 4 3 4 3s1-3 4-3c6 0 5 8-4 14Z" fill={c.roof} /></g>
  </>,
  leaderboard: <>
    <rect y="96" width="240" height="24" fill={c.hill} /><path d="M186 96V22" stroke={c.stoneDark} strokeWidth="6" /><rect x="150" y="14" width="72" height="44" rx="3" fill="#fff" stroke={c.stoneDark} strokeWidth="2" /><path d="M172 30h28v18h-28Z" fill="none" stroke={c.roof} strokeWidth="2.5" />
    <path d="M170 56h32" stroke={c.roof} strokeWidth="4" strokeLinecap="round" /><path d="m173 58 5 18h16l5-18M182 58l2 18M190 58l-2 18" fill="none" stroke={c.stoneDark} strokeWidth="1.5" />
    <path d="M60 78Q100 6 176 42" fill="none" stroke={c.woodDark} strokeWidth="2.5" strokeDasharray="2 8" strokeLinecap="round" /><circle cx="52" cy="82" r="15" fill="#c98f52" stroke={c.woodDark} strokeWidth="2" /><path d="M37 82h30M52 67v30M42 71q9 11 0 22M62 71q-9 11 0 22" fill="none" stroke={c.woodDark} strokeWidth="1.5" />
  </>,
  "adversarial-validation": <>
    <Table />
    {[8, 4, 0].map((d) => <Card key={d} x={66 + d} y={60 - d / 2} turn={-4}>{d === 0 && <Text x={0} y={6}>4+7</Text>}</Card>)}{[8, 4, 0].map((d) => <Card key={d} x={166 + d} y={60 - d / 2} turn={5}>{d === 0 && <Text x={0} y={6} size={14}>31+8</Text>}</Card>)}
    <Text x={120} y={68} size={30}>?</Text>
  </>,
  "nested-validation": <>
    <Table />
    <path d="M70 76Q120-18 166 56" fill="none" stroke={c.woodDark} strokeWidth="2.5" strokeDasharray="2 8" strokeLinecap="round" />
    {[[58, 72, 17, c.wood], [118, 34, 21, c.sun], [178, 70, 17, c.sun]].map(([x, y, r, fill]) => <g key={x}><circle cx={x} cy={y} r={r} fill={String(fill)} stroke={c.woodDark} strokeWidth="2" /><circle cx={x} cy={y} r={+r - 5} fill="none" stroke={c.woodDark} strokeWidth="1.2" /></g>)}<Text x={118} y={41} size={20}>?</Text>
  </>,
};
