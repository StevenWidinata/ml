import type { ReactNode } from "react";
import { tones as c } from "@/components/map/scenes";
import { featuresArt } from "./art/features";
import { ensemblesArt } from "./art/ensembles";
import { timeArt } from "./art/time";
import { sensesArt } from "./art/senses";
import { readersArt } from "./art/readers";
import { lookersArt } from "./art/lookers";
import { netsArt } from "./art/nets";
import { groupsArt } from "./art/groups";
import { shapesArt } from "./art/shapes";
import { treesArt } from "./art/trees";
import { validationArt } from "./art/validation";

const Glass = ({ x, y }: { x: number; y: number }) => <g><path d={`M${x} ${y}h16l-3 24h-10Z`} fill="#c98f52" stroke={c.woodDark} strokeWidth="1.5" strokeLinejoin="round" /><path d={`M${x + 9} ${y}l4-9`} stroke={c.roof} strokeWidth="2.5" strokeLinecap="round" /><path d={`M${x + 4} ${y + 5}h5v5h-5Z`} fill="#fff" opacity="0.8" /></g>;
const House = ({ x, y, s = 1, children }: { x: number; y: number; s?: number; children?: ReactNode }) => <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-19-22v22h38v-22Z" fill={c.cream} stroke={c.stoneDark} strokeWidth="1.5" /><path d="M-25-21 0-43 25-21Z" fill={c.roof} strokeLinejoin="round" stroke={c.roof} strokeWidth="2" /><rect x="-5" y="-15" width="10" height="15" fill={c.woodDark} />{children}</g>;
const Flag = ({ fill }: { fill: string }) => <g><path d="M12-34v-20" stroke={c.woodDark} strokeWidth="2" /><path d="M12-54h16v10H12Z" fill={fill} /></g>;

const art: Record<string, ReactNode> = {
  ...validationArt, ...treesArt, ...featuresArt, ...shapesArt, ...groupsArt, ...ensemblesArt, ...timeArt, ...sensesArt, ...netsArt, ...readersArt, ...lookersArt,
  "linear-regression": <>
    <circle cx="204" cy="28" r="13" fill={c.sun} /><path d="M0 92Q110 80 240 92V120H0Z" fill={c.grass} />
    <path d="M52 50v58M168 50v58" stroke={c.woodDark} strokeWidth="5" /><rect x="44" y="76" width="132" height="32" rx="3" fill={c.wood} /><rect x="40" y="71" width="140" height="8" rx="3" fill={c.woodDark} />
    <path d="M38 50 52 24h116l14 26Z" fill={c.cream} stroke={c.stoneDark} strokeWidth="1.5" strokeLinejoin="round" /><path d="m62 50 9-26h20l-4 26ZM111 50l1-26h20l4 26ZM159 50l-8-26h17l14 26Z" fill={c.roof} />
    <Glass x={64} y={47} /><Glass x={90} y={47} /><Glass x={116} y={47} /><rect x="142" y="52" width="16" height="19" rx="3" fill={c.water} stroke={c.stoneDark} strokeWidth="1.5" />
  </>,
  "logistic-regression": <>
    <path d="M0 62Q120 50 240 62V120H0Z" fill={c.grass} /><path d="M0 98Q120 86 240 98V120H0Z" fill={c.hill} />
    <g stroke="#fff" strokeWidth="1.2" opacity="0.9"><path d="M138 28v44M150 28v44M162 28v44M174 28v44M186 28v44M198 28v44M128 38h82M128 50h82M128 62h82" /></g>
    <path d="M126 74V26h86v48" fill="none" stroke="#fff" strokeWidth="6" strokeLinejoin="round" /><path d="M126 74V26h86v48" fill="none" stroke={c.stoneDark} strokeWidth="1" />
    <path d="M52 92Q100 40 156 44" fill="none" stroke={c.woodDark} strokeWidth="2.5" strokeDasharray="2 8" strokeLinecap="round" />
    <circle cx="46" cy="97" r="12" fill="#fff" stroke={c.ink} strokeWidth="2" /><path d="m46 91 6 4-2 7h-8l-2-7Z" fill={c.ink} />
  </>,
  ridge: <>
    <rect y="92" width="240" height="28" fill={c.wood} /><path d="M0 92h240" stroke={c.woodDark} strokeWidth="3" />
    <path d="M92 32h56v6c8 4 10 9 10 17v35q0 8-8 8H90q-8 0-8-8V55c0-8 2-13 10-17Z" fill="#f4f7f5" stroke={c.stoneDark} strokeWidth="2" /><rect x="88" y="22" width="64" height="11" rx="4" fill={c.woodDark} />
    {Array.from({ length: 27 }, (_, i) => <circle key={i} cx={91 + (i % 6) * 11 + (Math.floor(i / 6) % 2) * 4} cy={90 - Math.floor(i / 6) * 9} r="5" fill={[c.sun, "#c9a9a2", c.leaf][i % 3]} />)}
    {[[16, "64"], [170, "60"]].map(([x, n]) => <g key={n} transform={`translate(${x} 30)`}><path d="M10 0h34q10 0 10 10v14q0 10-10 10H32l-5 9-5-9H10Q0 34 0 24V10Q0 0 10 0Z" fill="#fff" stroke={c.stoneDark} strokeWidth="1.5" /><text x="27" y="23" textAnchor="middle" fontSize="17" fontWeight="650" fill={c.ink}>{n}</text></g>)}
  </>,
  knn: <>
    <path d="M0 74Q120 58 240 74V120H0Z" fill={c.hill} /><path d="M0 102h240v18H0Z" fill={c.stone} /><path d="M10 111h24M56 111h24M102 111h24M148 111h24M194 111h24" stroke="#fff" strokeWidth="2.5" />
    <House x={36} y={100}><Flag fill="#5b1f57" /></House><House x={88} y={100}><Flag fill="#5b1f57" /></House><House x={204} y={100}><Flag fill="#0f9488" /></House>
    <House x={146} y={100} s={1.12}><circle cx="12" cy="-52" r="11" fill="#fff" stroke={c.ink} strokeWidth="1.5" /><text x="12" y="-46" textAnchor="middle" fontSize="16" fontWeight="700" fill={c.ink}>?</text></House>
  </>,
  "naive-bayes": <>
    <rect y="86" width="240" height="34" fill={c.wood} /><path d="M0 86h240" stroke={c.woodDark} strokeWidth="3" />
    <path d="M30 44q0-20 20-20h36q20 0 20 20v50q0 8-8 8H38q-8 0-8-8Z" fill={c.leafDark} /><path d="M56 24q0-12 12-12t12 12" fill="none" stroke={c.leafDark} strokeWidth="5" /><rect x="42" y="62" width="52" height="30" rx="6" fill={c.leaf} /><path d="M42 70h52" stroke={c.leafDark} strokeWidth="2.5" />
    <g transform="rotate(-7 170 66)"><rect x="126" y="34" width="86" height="60" rx="4" fill="#fff" stroke={c.stoneDark} strokeWidth="1.5" /><text x="169" y="62" textAnchor="middle" fontSize="18" fontWeight="650" fill={c.ink}>haha ok</text><path d="M140 78h36" stroke={c.stone} strokeWidth="3" strokeLinecap="round" /><text x="194" y="84" textAnchor="middle" fontSize="17" fontWeight="700" fill={c.ink}>?</text></g>
  </>,
};

export const StoryArt = ({ slug, className }: { slug: string; className?: string }) => (
  <svg viewBox="0 0 240 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className={`block ${className}`}><rect width="240" height="120" fill={c.sky} />{art[slug]}</svg>
);
