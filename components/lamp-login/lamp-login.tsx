"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent, type PointerEvent } from "react";
import { signIn } from "@/app/login/actions";
import { LanguageSwitch } from "@/components/language-switch";
import { text, type Lang } from "@/lib/i18n";
import styles from "./lamp-login.module.css";
import { LampScene } from "./lamp-scene";
import { PullChain } from "./pull-chain";
import { drawLine, fling } from "./trampoline";

type Problem = { kind: "empty" | "rejected" | "failed" | "refused" } | { kind: "locked"; until: number };

const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function LampLogin({ lang }: { lang: Lang }) {
  const t = text[lang];
  const router = useRouter();
  const [lit, setLit] = useState(false);
  const [entering, setEntering] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<Problem | null>(null);
  const [now, setNow] = useState(0);

  const svg = useRef<SVGSVGElement>(null);
  const lampPart = useRef<SVGGElement>(null);
  const chainPart = useRef<SVGPathElement>(null);
  const knobPart = useRef<SVGGElement>(null);
  const chain = useRef<PullChain | null>(null);
  const grab = useRef<{ dx: number; dy: number; startX: number; startY: number; moved: boolean } | null>(null);
  const usernameInput = useRef<HTMLInputElement>(null);
  const passwordInput = useRef<HTMLInputElement>(null);
  const field = useRef<HTMLDivElement>(null);
  const line = useRef<SVGPathElement>(null);

  // Keep the resting line as wide as the field.
  useEffect(() => {
    const element = field.current!;
    const path = line.current!;
    const observer = new ResizeObserver(() => drawLine(path, element.offsetWidth, 0));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const lockedUntil = problem?.kind === "locked" ? problem.until : 0;
  useEffect(() => {
    if (!lockedUntil) return;
    const timer = setInterval(() => {
      setNow(Date.now());
      if (Date.now() >= lockedUntil) setProblem(null);
    }, 1000);
    return () => clearInterval(timer);
  }, [lockedUntil]);

  useEffect(() => {
    const parts = { chain: chainPart.current!, knob: knobPart.current!, lamp: lampPart.current! };
    const instance = new PullChain(parts, () => setLit((on) => !on));
    chain.current = instance;
    return () => instance.stop();
  }, []);

  useEffect(() => {
    // On touch screens focusing would open the keyboard over the lamp.
    if (!lit || !matchMedia("(pointer: fine)").matches) return;
    const timer = setTimeout(() => {
      // Someone already typing keeps their place, or a password could land in the username.
      const input = usernameInput.current;
      if (!input?.form?.contains(document.activeElement)) input?.focus();
    }, 200);
    return () => clearTimeout(timer);
  }, [lit]);

  function tug() {
    if (reducedMotion()) setLit((on) => !on);
    else chain.current?.tug();
  }

  function toLamp(event: PointerEvent) {
    const point = new DOMPoint(event.clientX, event.clientY);
    return point.matrixTransform(svg.current!.getScreenCTM()!.inverse());
  }
  function onCordDown(event: PointerEvent<HTMLButtonElement>) {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const at = toLamp(event);
    const { x, y } = chain.current!.grip;
    grab.current = { dx: x - at.x, dy: y - at.y, startX: event.clientX, startY: event.clientY, moved: false };
  }
  function onCordMove(event: PointerEvent<HTMLButtonElement>) {
    const held = grab.current;
    if (!held) return;
    held.moved ||= Math.hypot(event.clientX - held.startX, event.clientY - held.startY) > 4;
    if (!held.moved) return;
    const at = toLamp(event);
    chain.current!.hold({ x: at.x + held.dx, y: at.y + held.dy });
  }
  function onCordUp() {
    const held = grab.current;
    if (!held) return;
    grab.current = null;
    if (held.moved) chain.current!.release();
    else tug();
  }

  function refuse(next: Problem) {
    const length = password.length;
    setProblem(next);
    setPassword("");
    setVisible(false);
    passwordInput.current?.focus();
    if (!reducedMotion()) void fling(field.current!, line.current!, length);
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (busy || entering) return;
    if (!username || !password) {
      setProblem({ kind: "empty" });
      (username ? passwordInput : usernameInput).current?.focus();
      return;
    }
    setBusy(true);
    setProblem(null);
    try {
      const result = await signIn(username, password);
      if (result.status === "ok") {
        setEntering(true);
        setTimeout(() => router.replace("/"), reducedMotion() ? 0 : 420);
        return;
      }
      if (result.status === "locked") {
        setNow(Date.now());
        refuse({ kind: "locked", until: Date.now() + result.seconds * 1000 });
      } else refuse({ kind: "rejected" });
    } catch (error) {
      // The browser throws a TypeError when nothing answered. Anything else is an answer, such as the 429 of the Vercel Firewall.
      setProblem({ kind: error instanceof TypeError ? "failed" : "refused" });
    } finally {
      setBusy(false);
    }
  }

  const message = !problem
    ? ""
    : problem.kind === "locked"
      ? t.locked(Math.max(1, Math.ceil((problem.until - now) / 1000)))
      : t[problem.kind];
  const refused = problem?.kind === "rejected" || problem?.kind === "locked";

  return (
    <main className={`${styles.room} ${lit ? styles.lit : ""} ${entering ? styles.entering : ""}`}>
      <div className={styles.glow} />
      <div className={styles.topBar}>
        <LanguageSwitch lang={lang} />
      </div>

      <div className={styles.lampSpace}>
        <div className={styles.lamp}>
          <LampScene svg={svg} lamp={lampPart} chain={chainPart} knob={knobPart} />
          <button
            type="button"
            className={styles.cordButton}
            aria-label={lit ? t.cordOff : t.cordOn}
            aria-pressed={lit}
            onPointerDown={onCordDown}
            onPointerMove={onCordMove}
            onPointerUp={onCordUp}
            onPointerCancel={onCordUp}
            // Pointers are handled above; detail is 0 for keyboards and assistive tech.
            onClick={(event) => event.detail === 0 && tug()}
          />
          <span className={styles.hint} aria-hidden="true">
            {t.hint}
          </span>
        </div>
      </div>

      <div className={styles.formSpace}>
        <form className={styles.card} onSubmit={onSubmit} inert={!lit || entering} noValidate>
          <h1 className="text-2xl font-medium">{t.title}</h1>

          <label htmlFor="username" className="mt-6 block text-sm text-soft">
            {t.username}
          </label>
          <input
            ref={usernameInput}
            id="username"
            name="username"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            className="mt-2 h-12 w-full rounded-t-lg border-b-2 border-change bg-well px-4 text-base text-ink"
          />

          <label htmlFor="password" className="mt-5 block text-sm text-soft">
            {t.password}
          </label>
          <div ref={field} className="relative mt-2">
            <input
              ref={passwordInput}
              id="password"
              name="password"
              type={visible ? "text" : "password"}
              autoComplete="current-password"
              autoCapitalize="none"
              spellCheck={false}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              aria-invalid={refused}
              aria-describedby="login-message"
              className="h-12 w-full rounded-t-lg bg-well pl-4 pr-20 text-base text-ink"
            />
            <button
              type="button"
              aria-label={visible ? t.hideLabel : t.showLabel}
              onClick={() => setVisible(!visible)}
              className="absolute right-1 top-0.5 h-11 cursor-pointer rounded-lg px-3 text-sm font-medium text-press hover:underline"
            >
              {visible ? t.hide : t.show}
            </button>
            <svg className={styles.line} data-refused={refused} aria-hidden="true">
              <path ref={line} />
            </svg>
          </div>

          <p id="login-message" role="alert" className="mt-3 min-h-10 text-sm leading-5 text-wrong">
            {message}
          </p>

          <button
            type="submit"
            aria-disabled={busy}
            className="btn mt-3 w-full"
          >
            {busy ? t.checking : t.submit}
          </button>
        </form>
      </div>
      <noscript>
        <p className="absolute inset-x-0 bottom-4 text-center text-soft">{t.noscript}</p>
      </noscript>
    </main>
  );
}
