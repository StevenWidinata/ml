/**
 * A beaded pull-chain hanging from the lamp, in the units of the lamp's viewBox.
 * The chain is a Verlet rope. Pulling it past its length stretches the switch
 * spring until it clicks; letting go makes it recoil and swing. The lamp leans
 * towards the hand and rocks back, which in turn carries the chain with it.
 */
export const ANCHOR = { x: 236, y: 204 };
const FOOT = { x: 200, y: 602 };
const LINKS = 10;
const LINK = 8.6;
const LENGTH = LINKS * LINK;
const MAX_STRETCH = 26;
const CLICK_AT = 14;
const REARM_AT = 6;
const STEP = 1 / 120;
const GRAVITY = 1500;

type Point = { x: number; y: number };
type Parts = { chain: SVGPathElement; knob: SVGGElement; lamp: SVGGElement };

export class PullChain {
  private nodes = Array.from({ length: LINKS + 1 }, (_, i) => ({
    x: ANCHOR.x,
    y: ANCHOR.y + i * LINK,
    px: ANCHOR.x,
    py: ANCHOR.y + i * LINK,
  }));
  private hand: Point | null = null;
  private stretch = 0;
  private armed = true;
  private lean = 0;
  private leanSpeed = 0;
  private frame = 0;
  private last = 0;
  private left = 0;
  private quiet = 0;
  private tugTime = -1;

  constructor(
    private parts: Parts,
    private onClick: () => void,
  ) {
    this.draw();
  }

  get end(): Point {
    return this.nodes[LINKS];
  }

  /** Where a hand takes hold: at the hanging length, or a pull that starts while the chain bounces up falls short of the click. */
  get grip(): Point {
    return { x: this.end.x, y: ANCHOR.y + LENGTH };
  }

  hold(at: Point) {
    this.tugTime = -1;
    this.hand = { ...at };
    this.wake();
  }

  release() {
    // A pull quicker than one frame was never looked at, so look once before letting go.
    if (this.hand) this.step();
    this.hand = null;
    this.wake();
  }

  /** A short pull without a hand, for taps and the keyboard. */
  tug() {
    this.tugTime = 0;
    this.wake();
  }

  stop() {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
  }

  private wake() {
    this.quiet = 0;
    if (this.frame) return;
    this.last = performance.now();
    this.frame = requestAnimationFrame(this.tick);
  }

  private tick = (now: number) => {
    // The frame's timestamp can be slightly older than performance.now().
    this.left += Math.max(0, Math.min(0.05, (now - this.last) / 1000));
    this.last = now;
    while (this.left >= STEP) {
      this.step();
      this.left -= STEP;
    }
    this.draw();
    this.frame = this.quiet > 0.4 ? 0 : requestAnimationFrame(this.tick);
  };

  private anchor(): Point {
    const dx = ANCHOR.x - FOOT.x;
    const dy = ANCHOR.y - FOOT.y;
    return { x: FOOT.x + dx - dy * this.lean, y: FOOT.y + dy + dx * this.lean };
  }

  private step() {
    if (this.tugTime >= 0) {
      this.tugTime += STEP;
      const p = Math.min(1, this.tugTime / 0.17);
      this.hand = { x: ANCHOR.x + 5 * p, y: ANCHOR.y + LENGTH + 21 * p * p };
      if (this.tugTime > 0.21) {
        this.tugTime = -1;
        this.hand = null;
      }
    }

    const top = this.anchor();
    let grip: Point | null = null;
    if (this.hand) {
      const dx = this.hand.x - top.x;
      const dy = this.hand.y - top.y;
      const distance = Math.hypot(dx, dy) || 1;
      const reach = Math.min(distance, LENGTH + MAX_STRETCH);
      this.stretch = Math.max(0, reach - LENGTH);
      grip = { x: top.x + (dx / distance) * reach, y: top.y + (dy / distance) * reach };
      if (this.armed && this.stretch > CLICK_AT) {
        this.armed = false;
        this.leanSpeed -= 0.05;
        this.onClick();
      }
    } else {
      this.stretch *= Math.exp(-38 * STEP);
    }
    if (this.stretch < REARM_AT) this.armed = true;

    // The lamp is a stiff, lightly damped spring that leans with the pull.
    const side = grip ? (grip.x - top.x) / LENGTH : 0;
    const target = (this.stretch / MAX_STRETCH) * (0.006 + side * 0.022);
    this.leanSpeed += (-260 * (this.lean - target) - 5.5 * this.leanSpeed) * STEP;
    this.lean += this.leanSpeed * STEP;

    let energy = Math.abs(this.leanSpeed) * 60 + this.stretch;
    this.nodes.forEach((node, i) => {
      if (i === 0) return;
      const vx = (node.x - node.px) * 0.989;
      const vy = (node.y - node.py) * 0.989;
      node.px = node.x;
      node.py = node.y;
      node.x += vx;
      node.y += vy + GRAVITY * STEP * STEP;
      energy = Math.max(energy, (Math.abs(vx) + Math.abs(vy)) * 12);
    });

    const rest = LINK + this.stretch / LINKS;
    for (let round = 0; round < 24; round++) {
      this.nodes[0].x = top.x;
      this.nodes[0].y = top.y;
      if (grip) Object.assign(this.end, grip);
      for (let i = 0; i < LINKS; i++) {
        const a = this.nodes[i];
        const b = this.nodes[i + 1];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const distance = Math.hypot(dx, dy) || 1;
        const pull = (distance - rest) / distance;
        // The brass knob weighs far more than one bead.
        const share = i === 0 ? 1 : i === LINKS - 1 ? (grip ? 0 : 0.12) : 0.5;
        b.x -= dx * pull * share;
        b.y -= dy * pull * share;
        if (i > 0) {
          a.x += dx * pull * (1 - share);
          a.y += dy * pull * (1 - share);
        }
      }
    }
    this.quiet = this.hand || energy > 0.35 ? 0 : this.quiet + STEP;
  }

  private draw() {
    const n = this.nodes;
    let d = `M${n[0].x.toFixed(2)} ${n[0].y.toFixed(2)}`;
    for (let i = 1; i < LINKS; i++) {
      const mx = (n[i].x + n[i + 1].x) / 2;
      const my = (n[i].y + n[i + 1].y) / 2;
      d += `Q${n[i].x.toFixed(2)} ${n[i].y.toFixed(2)} ${mx.toFixed(2)} ${my.toFixed(2)}`;
    }
    d += `L${this.end.x.toFixed(2)} ${this.end.y.toFixed(2)}`;
    this.parts.chain.setAttribute("d", d);
    const before = n[LINKS - 2];
    const angle = (Math.atan2(before.x - this.end.x, this.end.y - before.y) * 180) / Math.PI;
    this.parts.knob.setAttribute("transform", `translate(${this.end.x.toFixed(2)} ${this.end.y.toFixed(2)}) rotate(${angle.toFixed(2)})`);
    this.parts.lamp.setAttribute("transform", `rotate(${((this.lean * 180) / Math.PI).toFixed(3)} ${FOOT.x} ${FOOT.y})`);
  }
}
