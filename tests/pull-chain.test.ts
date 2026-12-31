import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { ANCHOR, PullChain } from "@/components/lamp-login/pull-chain";

let next: FrameRequestCallback | null, time: number;
const part = { setAttribute() {} } as unknown as SVGPathElement & SVGGElement;
const frame = () => { const run = next; next = null; time += 1000 / 60; run?.(time); };

beforeEach(() => {
  next = null; time = 0;
  vi.stubGlobal("requestAnimationFrame", (run: FrameRequestCallback) => { next = run; return 1; });
  vi.stubGlobal("cancelAnimationFrame", () => { next = null; });
  vi.spyOn(performance, "now").mockImplementation(() => time);
});
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

it("counts a pull that is over before the next frame, but not a short one", () => {
  for (const [far, clicks] of [[30, 1], [10, 0]]) {
    const click = vi.fn(), chain = new PullChain({ chain: part, knob: part, lamp: part }, click);
    const { x, y } = chain.grip;
    chain.hold({ x, y: y + far });
    chain.release();
    expect(click).toHaveBeenCalledTimes(clicks);
    chain.stop();
  }
});

it("measures a pull from the hanging length while the chain still bounces", () => {
  const click = vi.fn(), chain = new PullChain({ chain: part, knob: part, lamp: part }, click);
  const rest = chain.end.y;
  chain.tug();
  for (let i = 0; i < 200 && !(click.mock.calls.length && chain.end.y < rest - 15); i++) frame();
  expect(chain.end.y).toBeLessThan(rest - 15);
  expect(chain.grip.y).toBeCloseTo(rest);
  expect(chain.grip.y).toBeGreaterThan(ANCHOR.y);
  const { x, y } = chain.grip;
  for (let i = 1; i <= 5; i++) { chain.hold({ x, y: y + i * 6 }); frame(); }
  chain.release();
  expect(click).toHaveBeenCalledTimes(2);
  chain.stop();
});
