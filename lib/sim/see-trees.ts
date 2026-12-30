import { random } from "./knn";
import { tea, type Pt } from "./see";
/* Small, real calculations behind the pictures of the tree lessons. */
const sum = (v: number[]) => v.reduce((a, b) => a + b, 0), mean = (v: number[]) => sum(v) / v.length;

/** Fifteen school days: temperature, rain in mm, and whether the class played outside. */
export const days = [[22, 1, 1], [24, 3, 1], [26, 0, 1], [27, 5, 1], [29, 2, 1], [25, 6, 1], [30, 4, 1], [23, 12, 0], [28, 14, 0], [26, 17, 0], [31, 11, 0], [34, 2, 0], [35, 5, 0], [33, 0, 0], [21, 4, 0]].map(([heat, rain, out]) => ({ heat, rain, out }));
type Day = (typeof days)[number];
type Cut = { key: "heat" | "rain"; at: number };
const mixed = (list: Day[]) => { const p = mean(list.map((d) => d.out)); return list.length * p * (1 - p); };
/** The question that leaves the two halves as unmixed as possible. */
export function bestQuestion(list: Day[]): Cut {
  let best = { key: "heat" as Cut["key"], at: 0 }, low = Infinity;
  for (const key of ["heat", "rain"] as const) {
    const values = [...new Set(list.map((d) => d[key]))].sort((a, b) => a - b);
    values.slice(1).forEach((v, i) => {
      const at = (v + values[i]) / 2, left = list.filter((d) => d[key] < at), right = list.filter((d) => d[key] > at), m = mixed(left) + mixed(right);
      if (m < low - 1e-9) { low = m; best = { key, at }; }
    });
  }
  return best;
}
/** Three questions, one after the other. Each one splits the only box that is still mixed. */
export const questions: Cut[] = [];
const boxes = [days];
for (let i = 0; i < 3; i++) {
  const at = boxes.findIndex((b) => mixed(b) > 0), box = boxes[at], cut = bestQuestion(box);
  questions.push(cut);
  boxes.splice(at, 1, box.filter((d) => d[cut.key] < cut.at), box.filter((d) => d[cut.key] > cut.at));
}
/** Days that are right when every box answers what most of its days did. */
export function rightAfter(asked: number) {
  let list = [days];
  for (const q of questions.slice(0, asked)) list = list.flatMap((b) => (mixed(b) > 0 ? [b.filter((d) => d[q.key] < q.at), b.filter((d) => d[q.key] > q.at)] : [b]));
  return sum(list.map((b) => { const yes = sum(b.map((d) => d.out)); return Math.max(yes, b.length - yes); }));
}

/** Nine guesses of the weight of a pumpkin in kg, made alone, and made after one loud voice said 63. */
export const PUMPKIN = 50, alone = [31, 38, 44, 47, 52, 55, 58, 63, 70], copied = [60, 61, 62, 62, 63, 63, 64, 65, 66];
export const crowd = mean, typicalMiss = (list: number[]) => mean(list.map((g) => Math.abs(g - PUMPKIN)));

/** Boosting on the iced tea days: start with the average, then add a part of what one cut explains. */
export const PART = 0.5;
function stump(points: Pt[], y: number[], cutAt?: number) {
  let best = { at: 0, low: 0, high: 0, bad: Infinity };
  for (let i = 1; i < points.length; i++) {
    const at = cutAt ?? (points[i].x + points[i - 1].x) / 2, left = y.filter((_, j) => points[j].x < at), right = y.filter((_, j) => points[j].x >= at);
    if (!left.length || !right.length) continue;
    const low = mean(left), high = mean(right), bad = sum(left.map((v) => (v - low) ** 2)) + sum(right.map((v) => (v - high) ** 2));
    if (bad < best.bad) best = { at, low, high, bad };
  }
  return best;
}
export function boosted(rounds: number) {
  const start = mean(tea.map((p) => p.y)), trees: ReturnType<typeof stump>[] = [];
  const at = (x: number) => start + sum(trees.map((t) => PART * (x < t.at ? t.low : t.high)));
  for (let r = 0; r < rounds; r++) trees.push(stump(tea, tea.map((p) => p.y - at(p.x))));
  return at;
}
export const teaMiss = (at: (x: number) => number) => mean(tea.map((p) => Math.abs(p.y - at(p.x))));

/** Trees with one cut on the same days: the best cut, or the average of n cuts at random places. */
export const oneCut = () => { const t = stump(tea, tea.map((p) => p.y)); return (x: number) => (x < t.at ? t.low : t.high); };
export function randomCuts(n: number) {
  const { uniform } = random(5), y = tea.map((p) => p.y);
  const trees = Array.from({ length: n }, () => stump(tea, y, 22.05 + uniform() * 11.9));
  return (x: number) => mean(trees.map((t) => (x < t.at ? t.low : t.high)));
}

/** Forty children: height in cm, and whether they can reach the top shelf. */
const draw = random(12);
export const children = Array.from({ length: 40 }, (_, i) => { const cm = 110 + i * 1.2 + draw.uniform(); return { cm, reach: cm + draw.normal() * 5 > 136 }; });
export const BINS = 8, binOf = (i: number) => Math.floor((i / children.length) * BINS);
const rightAt = (cut: number) => children.filter((k, i) => (i >= cut) === k.reach).length;
/** Best place to cut, when every place is tried or only the borders between the boxes. */
export const everyCut = Array.from({ length: children.length - 1 }, (_, i) => i + 1), boxCuts = everyCut.filter((i) => binOf(i) !== binOf(i - 1));
export const bestOf = (cuts: number[]) => cuts.reduce((b, c) => (rightAt(c) > rightAt(b) ? c : b));
export const rightWith = (cuts: number[]) => rightAt(bestOf(cuts));

/** Fifty days at the tea stand: how far the sales were above the usual, added up per kind of day. */
export const monday = { days: 1, more: 6 }, saturday = { days: 9, more: 54 }, others = { days: 40, more: -60 };
export const BRAKE = 1, PRICE = 50;
type Box = typeof monday;
export const correction = (b: Box, brake: number) => b.more / (b.days + brake);
const worth = (b: Box) => b.more ** 2 / (b.days + BRAKE) / 2;
const join = (a: Box, b: Box) => ({ days: a.days + b.days, more: a.more + b.more });
/** What a rule of its own earns, the way XGBoost counts it. */
export const earns = (a: Box, rest: Box) => worth(a) + worth(rest) - worth(join(a, rest));
export const saturdayEarns = earns(saturday, join(monday, others)), mondayEarns = earns(monday, others);

/** Eight visitors in a queue: which stall, and whether they liked it. */
export const queue = [["A", 1], ["B", 0], ["A", 1], ["C", 1], ["A", 0], ["B", 1], ["A", 1], ["B", 0]].map(([stall, liked]) => ({ stall: String(stall), liked: +liked }));
export const secondOrder = [4, 2, 7, 0, 5, 3, 1, 6];
export const stallMean = (stall: string) => mean(queue.filter((v) => v.stall === stall).map((v) => v.liked));
/** Only people earlier in this order count, plus one imaginary visitor who liked it by half. */
export function fromBefore(order: number[], place: number) {
  const before = order.slice(0, place).filter((i) => queue[i].stall === queue[order[place]].stall);
  return (sum(before.map((i) => queue[i].liked)) + 0.5) / (before.length + 1);
}

/** Eight words to spell. Which are wrong after each round of practice. */
export const spelling = 8, wrongRounds = [[2, 5], [6]];
export function attention(rounds: number) {
  let w = Array.from({ length: spelling }, () => 1 / spelling);
  for (const wrong of wrongRounds.slice(0, rounds)) {
    const error = sum(wrong.map((i) => w[i]));
    w = w.map((v, i) => v * (wrong.includes(i) ? (1 - error) / error : 1));
    const total = sum(w);
    w = w.map((v) => v / total);
  }
  return w;
}
/** How loud each round speaks in the final vote. */
export const voice = (round: number) => { const w = attention(round), error = sum(wrongRounds[round].map((i) => w[i])); return Math.log((1 - error) / error); };
