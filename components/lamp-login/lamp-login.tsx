"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent, type PointerEvent } from "react";
import { signIn } from "@/app/login/actions";
import { LanguageSwitch } from "@/components/language-switch";
import { text, type Lang } from "@/lib/i18n";
import styles from "./lamp-login.module.css";
import { drawLine, fling } from "./trampoline";
import { boundaryPath, points } from "./wall-data";

type Problem = { kind: "empty" | "rejected" | "failed" } | { kind: "locked"; until: number };
const PULL_LIMIT = 46;
const PULL_TO_SWITCH = 20;

const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function LampLogin({ lang }: { lang: Lang }) {
  const t = text[lang];
  const router = useRouter();
  const [lit, setLit] = useState(false);
  const [entering, setEntering] = useState(false);
  const [pull, setPull] = useState(0);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<Problem | null>(null);
  const [now, setNow] = useState(0);

  const dragFrom = useRef<number | null>(null);
  const dragged = useRef(false);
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

  function toggleLamp() {
    const next = !lit;
    setLit(next);
    // On touch screens focusing would open the keyboard over the lamp.
    if (next && matchMedia("(pointer: fine)").matches) {
      setTimeout(() => usernameInput.current?.focus(), 200);
    }
  }

  function onCordDown(event: PointerEvent<HTMLButtonElement>) {
    event.currentTarget.setPointerCapture(event.pointerId);
    dragFrom.current = event.clientY;
    dragged.current = false;
  }
  function onCordMove(event: PointerEvent<HTMLButtonElement>) {
    if (dragFrom.current === null) return;
    const distance = Math.max(0, Math.min(PULL_LIMIT, event.clientY - dragFrom.current));
    if (distance > 4) dragged.current = true;
    setPull(distance);
  }
  function onCordUp() {
    if (dragFrom.current === null) return;
    dragFrom.current = null;
    if (dragged.current && pull >= PULL_TO_SWITCH) toggleLamp();
    setPull(0);
  }
  function onCordClick() {
    // A drag also ends in a click; it has already been handled.
    if (dragged.current) {
      dragged.current = false;
      return;
    }
    setPull(PULL_LIMIT * 0.7);
    setTimeout(() => setPull(0), 130);
    toggleLamp();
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
    } catch {
      setProblem({ kind: "failed" });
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
          <svg viewBox="0 0 400 620" aria-hidden="true">
            <defs>
              <radialGradient id="reach" gradientUnits="userSpaceOnUse" cx="200" cy="170" r="760">
                <stop offset="0" stopColor="#fff" />
                <stop offset="0.45" stopColor="#fff" stopOpacity="0.6" />
                <stop offset="1" stopColor="#fff" stopOpacity="0" />
              </radialGradient>
              <mask id="lit-wall" maskUnits="userSpaceOnUse" x="-600" y="-300" width="2000" height="900">
                <rect x="-600" y="-300" width="2000" height="820" fill="url(#reach)" />
              </mask>
              <linearGradient id="down" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#ffd793" stopOpacity="0.55" />
                <stop offset="1" stopColor="#ffb860" stopOpacity="0.04" />
              </linearGradient>
              <linearGradient id="up" x1="0" y1="1" x2="0" y2="0">
                <stop offset="0" stopColor="#ffd793" stopOpacity="0.4" />
                <stop offset="1" stopColor="#ffb860" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="metal" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#6d5330" />
                <stop offset="0.4" stopColor="#d3a860" />
                <stop offset="1" stopColor="#5a4427" />
              </linearGradient>
              <filter id="soft" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="9" />
              </filter>
            </defs>

            <g className={styles.wall} mask="url(#lit-wall)" stroke="#f4ead9" strokeWidth="1.8" fill="none">
              <path d={boundaryPath} stroke="#ffc873" strokeOpacity="0.75" strokeDasharray="9 8" />
              {points.map((p, i) =>
                p.above ? (
                  <circle key={i} cx={p.x} cy={p.y} r="4.2" strokeOpacity="0.6" />
                ) : (
                  <path key={i} d={`M${p.x - 4} ${p.y - 4}l8 8m0 -8l-8 8`} strokeOpacity="0.6" />
                ),
              )}
            </g>

            <g className={styles.light}>
              <path d="M104 204H296L452 606H-52Z" fill="url(#down)" filter="url(#soft)" />
              <path d="M150 92H250L372 -130H28Z" fill="url(#up)" filter="url(#soft)" />
            </g>

            <ellipse cx="200" cy="607" rx="80" ry="10" fill="#000" fillOpacity="0.45" />
            <rect x="197" y="196" width="6" height="402" fill="url(#metal)" />
            <path d="M128 602c0-9 32-13 72-13s72 4 72 13z" fill="url(#metal)" />
            <path className={styles.shade} d="M150 92H250L300 204H100Z" />
            <path d="M150 92H250M100 204H300" stroke="#8a6a3c" strokeWidth="3" strokeLinecap="round" />
            <ellipse className={styles.light} cx="200" cy="205" rx="62" ry="6" fill="#fff3d6" />

            <path d={`M234 206V${288 + pull}`} stroke="#c2964c" strokeWidth="2.5" />
            <g transform={`translate(234 ${288 + pull})`}>
              <circle r="4" fill="#c2964c" />
              <path d="M-6 4H6L9 32Q0 39 -9 32Z" fill="url(#metal)" />
            </g>
          </svg>
          <button
            type="button"
            className={styles.cordButton}
            aria-label={lit ? t.cordOff : t.cordOn}
            aria-pressed={lit}
            onPointerDown={onCordDown}
            onPointerMove={onCordMove}
            onPointerUp={onCordUp}
            onPointerCancel={onCordUp}
            onClick={onCordClick}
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
            className="mt-2 h-12 w-full rounded-t-lg border-b-2 border-brass bg-field px-4 text-base text-paper"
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
              className="h-12 w-full rounded-t-lg bg-field pl-4 pr-20 text-base text-paper"
            />
            <button
              type="button"
              aria-label={visible ? t.hideLabel : t.showLabel}
              onClick={() => setVisible(!visible)}
              className="absolute right-1 top-0.5 h-11 cursor-pointer rounded-lg px-3 text-sm text-muted transition-colors hover:text-paper"
            >
              {visible ? t.hide : t.show}
            </button>
            <svg className={styles.line} data-refused={refused} aria-hidden="true">
              <path ref={line} />
            </svg>
          </div>

          <p id="login-message" role="alert" className="mt-3 min-h-10 text-sm leading-5 text-refuse">
            {message}
          </p>

          <button
            type="submit"
            aria-disabled={busy}
            className="mt-3 h-12 w-full cursor-pointer rounded-lg bg-lamp text-base font-medium text-room transition-[background-color,transform] duration-150 hover:bg-[#ffd48f] active:scale-[0.985]"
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
