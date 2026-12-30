import { random } from "./knn";
import { median } from "./prep";
/* Small, real calculations behind the pictures of the feature lessons. */
const sum = (v: number[]) => v.reduce((a, b) => a + b, 0), mean = (v: number[]) => sum(v) / v.length;

/** Ten children: minutes of practice written on the form (null is a blank), and whether they got stuck at the concert. */
export const forms = [[60, 0], [45, 0], [null, 1], [90, 0], [30, 1], [null, 1], [75, 0], [50, 0], [null, 1], [40, 0]].map(([minutes, stuck]) => ({ minutes, stuck: stuck === 1 }));
export const blanks = forms.filter((f) => f.minutes === null), filled = forms.filter((f) => f.minutes !== null);
export const middleMinutes = median(filled.map((f) => f.minutes!));
export const stuckIn = (list: typeof forms) => list.filter((f) => f.stuck).length;

/** Nine children in cm. The third was typed with one zero too many. */
export const TYPED = 2, truth = [128, 133, 135, 142, 131, 138, 145, 136, 140], typed = truth.map((h, i) => (i === TYPED ? h * 10 : h));
export const average = mean, middle = median;

/** Twelve practice cards. The exam has eight cards, and the first four of them were practised. */
export const practised = 12, exam = [1, 1, 1, 1, 1, 0, 0, 1].map((right, i) => ({ twin: i < 4, right: right === 1 }));
export const rightShare = (list: typeof exam) => mean(list.map((c) => +c.right));

/** Age in years and pocket money in rupiah. Who is most like you? */
export const people = [["You", "Kamu", 10, 20000], ["Tia", "Tia", 11, 23000], ["Grandpa", "Kakek", 66, 20500], ["Bima", "Bima", 9, 15000], ["Lala", "Lala", 12, 31000], ["Aunt", "Tante", 38, 45000]].map(([en, id, age, money]) => ({ name: { en: String(en), id: String(id) }, age: +age, money: +money }));
const spreadOf = (v: number[]) => Math.sqrt(mean(v.map((x) => (x - mean(v)) ** 2)));
export const spreads = { age: spreadOf(people.map((p) => p.age)), money: spreadOf(people.map((p) => p.money)) };
export const gap = (i: number, fair: boolean) => Math.hypot((people[i].age - people[0].age) / (fair ? spreads.age : 1), (people[i].money - people[0].money) / (fair ? spreads.money : 1));
export const mostLike = (fair: boolean) => [1, 2, 3, 4, 5].reduce((b, i) => (gap(i, fair) < gap(b, fair) ? i : b));

/** Price of three fruits in thousand rupiah, and what a straight line says when they are numbered 1, 2 and 3. */
export const fruits = [{ en: "Apple", id: "Apel", price: 8 }, { en: "Banana", id: "Pisang", price: 3 }, { en: "Cherry", id: "Ceri", price: 12 }];
const slope = (fruits[2].price - fruits[0].price) / 2;
export const numbered = fruits.map((_, i) => mean(fruits.map((f) => f.price)) + slope * (i - 1));

/** Two stalls: visitors who liked it, out of all visitors. Ten imaginary visitors are as happy as the whole street. */
export const oldStall = { liked: 30, all: 40 }, newStall = { liked: 1, all: 1 }, STREET = 0.6, EXTRA = 10;
export const rating = (s: { liked: number; all: number }, extra: number) => (s.liked + extra * STREET) / (s.all + extra);
export const withoutYou = rating({ liked: 0, all: 0 }, EXTRA);

/** Seconds for one lap: earlier laps and today. */
export const runners = [{ name: "Dina", laps: [48, 51, 50, 49, 52], today: 56 }, { name: "Raka", laps: [71, 67, 70, 73, 69], today: 62 }];
export const usual = (r: (typeof runners)[number]) => median(r.laps), against = (r: (typeof runners)[number]) => r.today - usual(r);

/** The place of an hour on a clock with 24 hours: to the right, and up. */
export const onCircle = (hour: number) => [Math.sin((2 * Math.PI * hour) / 24), Math.cos((2 * Math.PI * hour) / 24)];

/** A hundred superstitions, each a coin throw before every match: right about how many of 6 matches, and of the next 6. */
export const MATCHES = 6, beliefs = (() => {
  const { uniform } = random(5);
  for (let i = 0; i < 8; i++) uniform();
  return Array.from({ length: 100 }, () => { const right = Array.from({ length: 2 * MATCHES }, () => +(uniform() < 0.5)); return { first: sum(right.slice(0, MATCHES)), next: sum(right.slice(MATCHES)) }; });
})();
export const perfect = beliefs.filter((b) => b.first === MATCHES);
/** Chance that at least one of n superstitions is right about every match by luck. */
export const luckyChance = (n: number) => 1 - (1 - 0.5 ** MATCHES) ** n;

/** A hundred eggs, three of them bad. The careful helper puts eight aside. */
export const EGGS = 100, badEggs = [27, 58, 84], aside = [27, 58, 84, 12, 36, 41, 73, 90];
export const wronglyAside = aside.filter((i) => !badEggs.includes(i)).length;
