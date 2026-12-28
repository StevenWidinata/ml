/** The scatter plot chalked on the wall: two classes and the line that separates them. */
export const boundary = (x: number) => 175 + 95 * Math.sin(x / 165) + x * 0.12;

let seed = 7;
const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;

export const points = Array.from({ length: 170 }, () => {
  const x = Math.round(-420 + random() * 1700);
  const y = Math.round(-90 + random() * 590);
  const noisy = random() < 0.05;
  return { x, y, above: y < boundary(x) !== noisy };
}).filter((p) => Math.abs(p.y - boundary(p.x)) > 14);

export const boundaryPath = Array.from({ length: 86 }, (_, i) => {
  const x = -420 + i * 20;
  return `${i ? "L" : "M"}${x} ${boundary(x).toFixed(1)}`;
}).join("");
