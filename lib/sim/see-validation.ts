/* Small, real calculations behind the pictures of the validation lessons. */
const sum = (v: number[]) => v.reduce((a, b) => a + b, 0);

/** Right answers out of 4 photos, for each of the five piles. */
export const piles = [2, 4, 3, 4, 3], pileSize = 4;
export const pileTotal = sum(piles), cards = piles.length * pileSize;

/** Four friends with five recordings each. Which recordings are hidden, by number. */
export const friends = ["Ana", "Budi", "Citra", "Dina"], recordings = 5;
export const randomHidden = [1, 7, 8, 14, 17], wholeHidden = [15, 16, 17, 18, 19];
/** Hidden recordings of a friend whose voice is also in the part the app learns from. */
export const known = (hidden: number[]) => hidden.filter((h) => Array.from({ length: friends.length * recordings }, (_, i) => i).some((i) => !hidden.includes(i) && Math.floor(i / recordings) === Math.floor(h / recordings))).length;

/** Height of a bean plant in cm, one per day. */
export const plant = [5, 5.4, 6.1, 6.5, 7.3, 7.9, 8.4, 9.2, 9.9, 10.3, 11.2, 11.8, 12.7, 13.4];
export const someDays = [2, 5, 9], lastDays = [11, 12, 13];
/** Guess a hidden day from the nearest known day on each side. With nothing after it, copy the last known day. */
export function fromNeighbours(day: number, hidden: number[]) {
  let a = day - 1, b = day + 1;
  while (hidden.includes(a)) a--;
  while (hidden.includes(b)) b++;
  return b >= plant.length ? plant[a] : (plant[a] + plant[b]) / 2;
}
export const plantMiss = (hidden: number[]) => sum(hidden.map((d) => Math.abs(plant[d] - fromNeighbours(d, hidden)))) / hidden.length;

/** Parcels: km to go, and whether they came late. A sorry card goes out only after a parcel is late. */
export const oldParcels = [[3, 0], [5, 0], [6, 0], [8, 0], [9, 1], [11, 0], [14, 1], [16, 0], [18, 1], [21, 1]].map(([km, late]) => ({ km, late: !!late, card: !!late }));
export const newParcels = [[2, 0], [4, 0], [6, 0], [7, 0], [10, 0], [12, 1], [13, 1], [15, 1], [17, 0], [19, 1]].map(([km, late]) => ({ km, late: !!late, card: false }));
export const FAR = 12;
export const byCard = (p: { card: boolean }) => p.card, byKm = (p: { km: number }) => p.km > FAR;
export const rightOnes = (list: typeof oldParcels, rule: (p: (typeof oldParcels)[number]) => boolean) => list.filter((p) => rule(p) === p.late).length;

/** Baskets out of 10 throws, and later out of 100. */
export const throwers = [["Ana", 9, 62], ["Budi", 7, 66], ["Citra", 7, 58], ["Dina", 6, 64], ["Eko", 5, 60]].map(([name, few, many]) => ({ name: String(name), few: +few, many: +many }));
export const placeOf = (key: "few" | "many", i: number) => 1 + throwers.filter((t, j) => t[key] > throwers[i][key] || (t[key] === throwers[i][key] && j < i)).length;

/** Sums on practice cards and exam cards: how many words, and the biggest number on the card. */
export const practice = { words: [5, 6, 6, 7, 8, 8, 9, 10, 11, 12], number: [4, 7, 8, 11, 12, 14, 15, 17, 18, 22] };
export const exam = { words: [5, 6, 7, 7, 8, 9, 9, 10, 11, 12], number: [13, 19, 21, 24, 26, 27, 31, 33, 35, 38] };
/** The one cut that tells exam cards (above it) from practice cards best. */
export function bestCut(key: "words" | "number") {
  const all = [...new Set([...practice[key], ...exam[key]])].sort((a, b) => a - b);
  return all.slice(1).map((v, i) => { const at = (v + all[i]) / 2; return { at, right: practice[key].filter((x) => x < at).length + exam[key].filter((x) => x > at).length }; }).reduce((a, b) => (b.right > a.right ? b : a));
}
export const examLike = practice.number.filter((x) => x >= Math.min(...exam.number));

/** Ten coin flips guessed by eight pupils, and ten new flips for the winner. */
export const guesses = [5, 4, 6, 8, 3, 5, 6, 4], winnerAgain = 5, flips = 10;
export const champion = guesses.indexOf(Math.max(...guesses));
/** The best result to expect when n people only guess. */
export function expectedBest(n: number) {
  let ways = 1, below = 0, total = 0, before = 0;
  for (let k = 0; k <= flips; k++) {
    below += ways / 2 ** flips;
    total += k * (below ** n - before);
    before = below ** n;
    ways = (ways * (flips - k)) / (k + 1);
  }
  return total;
}
