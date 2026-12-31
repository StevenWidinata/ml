"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { STAGES, buildShapes } from "./shapes";

type Slide = { title: string; body: string; /** Words fixed to a place in the picture. */ labels: { text: string; at: [number, number, number] }[] };

const vertex = /* glsl */ `
  attribute vec3 p1, p2, p3, p4, p5;
  attribute vec4 trait;
  uniform float uStage, uSize;
  varying vec3 vColor;
  varying float vAlpha;

  // Each particle leaves at its own moment, so shapes pour into each other.
  float part(float stage) {
    float t = clamp(uStage - stage, 0.0, 1.0);
    return smoothstep(trait.z * 0.4, trait.z * 0.4 + 0.6, t);
  }
  void main() {
    float a = part(0.0), b = part(1.0), c = part(2.0), d = part(3.0), e = part(4.0);
    vec3 p = mix(mix(mix(mix(mix(position, p1, a), p2, b), p3, c), p4, d), p5, e);

    vec3 pale = vec3(0.47, 0.45, 0.52), plum = vec3(0.36, 0.12, 0.34), teal = vec3(0.06, 0.58, 0.53), red = vec3(0.75, 0.14, 0.21);
    vec3 kind = mix(teal, plum, trait.x);
    float held = step(0.5, trait.w) * step(trait.w, 1.5);
    float first = step(1.5, trait.w);
    vColor = mix(pale, red, trait.y);
    vColor = mix(vColor, mix(vec3(0.66, 0.64, 0.70), plum, held), b);
    vColor = mix(vColor, kind, c);
    vColor = mix(vColor, mix(vec3(0.62, 0.60, 0.66), plum, first), e);
    vAlpha = mix(0.8, 0.8 * (1.0 - trait.y), a);
    vAlpha = mix(vAlpha, 0.85, b);

    vec4 view = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * view;
    gl_PointSize = uSize * (1.0 + trait.y * (1.0 - a)) / -view.z;
  }
`;
const fragment = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float r = length(gl_PointCoord - 0.5);
    float edge = 1.0 - smoothstep(0.38, 0.5, r);
    if (edge * vAlpha < 0.02) discard;
    gl_FragColor = vec4(vColor, edge * vAlpha);
  }
`;

export function ParticleStory({ slides, actions }: { slides: Slide[]; actions: { href: string; label: string }[] }) {
  const holder = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const words = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let stopped = false;
    let cleanup = () => {};
    // Named parts only, so the bundler can leave the rest of three.js out.
    void import("three").then(({ BufferAttribute, BufferGeometry, PerspectiveCamera, Points, Scene, ShaderMaterial, Vector3, WebGLRenderer }) => {
      if (stopped) return;
      const box = holder.current!;
      // React clears refs before the last frame may run, so keep the element.
      const trackBox = track.current!;
      let renderer: InstanceType<typeof WebGLRenderer>;
      try {
        renderer = new WebGLRenderer({ alpha: true, antialias: false, powerPreference: "low-power" });
      } catch {
        return; // Without WebGL the text still tells the whole story.
      }
      box.prepend(renderer.domElement);
      const labels = [...words.current!.children].map((el) => ({ el: el as HTMLElement, slide: +(el as HTMLElement).dataset.slide!, at: new Vector3(...((el as HTMLElement).dataset.at!.split(",").map(Number) as [number, number, number])) }));
      const spot = new Vector3();
      const calm = matchMedia("(prefers-reduced-motion: reduce)");
      const small = innerWidth < 768;
      const { positions, traits } = buildShapes(small ? 3600 : 9000);
      const geometry = new BufferGeometry();
      positions.forEach((p, i) => geometry.setAttribute(i ? `p${i}` : "position", new BufferAttribute(p, 3)));
      geometry.setAttribute("trait", new BufferAttribute(traits, 4));
      const material = new ShaderMaterial({
        vertexShader: vertex,
        fragmentShader: fragment,
        uniforms: { uStage: { value: 0 }, uSize: { value: 1 } },
        transparent: true,
        depthWrite: false,
      });
      const cloud = new Points(geometry, material);
      cloud.frustumCulled = false;
      const scene = new Scene();
      scene.add(cloud);
      const camera = new PerspectiveCamera(38, 1, 0.1, 50);
      const pointer = { x: 0, y: 0 };
      let stage = 0;
      let turn = { x: 0, y: 0 };
      let frame = 0;
      let last = 0;

      function resize() {
        const { clientWidth: w, clientHeight: h } = box;
        const ratio = Math.min(devicePixelRatio, 2);
        renderer.setPixelRatio(ratio);
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        const wide = w >= 1024;
        camera.position.z = wide ? 8.6 : Math.max(16.8, 7.6 + 4.6 / Math.max(0.45, camera.aspect));
        // Move the picture beside the text on wide screens and above it on narrow ones.
        camera.setViewOffset(w, h, wide ? -w * 0.21 : 0, wide ? 0 : h * 0.26, w, h);
        camera.updateProjectionMatrix();
        material.uniforms.uSize.value = h * ratio * (small ? 0.042 : 0.036);
        wake();
      }
      function target() {
        const rect = trackBox.getBoundingClientRect();
        const raw = Math.max(0, Math.min(STAGES - 1, ((64 - rect.top) / (rect.height - box.clientHeight)) * (STAGES - 1)));
        if (calm.matches) return Math.round(raw);
        // Rest on each shape while its text is on screen.
        const base = Math.floor(raw);
        const t = Math.max(0, Math.min(1, (raw - base - 0.22) / 0.56));
        return base + t;
      }
      // Front-on for the charts, turned for the clouds.
      const poses = [[-0.1, 0.35], [0.15, -0.35], [0.2, -0.28], [0.12, 0.45], [0, -0.12], [0, 0.16]];
      function draw(now: number) {
        const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)) || 0.016;
        last = now;
        const goal = target();
        const follow = calm.matches ? 1 : 1 - Math.exp(-9 * dt);
        stage += (goal - stage) * follow;
        const i = Math.min(STAGES - 2, Math.floor(stage));
        const p = stage - i;
        const wanted = {
          x: poses[i][0] + (poses[i + 1][0] - poses[i][0]) * p + pointer.y * 0.12,
          y: poses[i][1] + (poses[i + 1][1] - poses[i][1]) * p + pointer.x * 0.28,
        };
        turn = { x: turn.x + (wanted.x - turn.x) * follow, y: turn.y + (wanted.y - turn.y) * follow };
        cloud.rotation.set(turn.x, turn.y, 0);
        material.uniforms.uStage.value = stage;
        renderer.render(scene, camera);
        for (const { el, slide, at } of labels) {
          const strength = Math.max(0, 1 - Math.abs(stage - slide) * 4);
          el.style.opacity = String(strength);
          if (!strength) continue;
          spot.copy(at).applyEuler(cloud.rotation).project(camera);
          const half = el.offsetWidth / 2 + 8, y = Math.max(20, ((1 - spot.y) / 2) * box.clientHeight), x = Math.max(half, Math.min(box.clientWidth - half, ((spot.x + 1) / 2) * box.clientWidth));
          el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
        }
        const still = Math.abs(goal - stage) + Math.abs(wanted.x - turn.x) + Math.abs(wanted.y - turn.y) < 0.0008;
        frame = still ? 0 : requestAnimationFrame(draw);
      }
      function wake() {
        if (!frame && !document.hidden) {
          last = performance.now();
          frame = requestAnimationFrame(draw);
        }
      }
      function onPointer(event: PointerEvent) {
        if (event.pointerType !== "mouse" || calm.matches) return;
        pointer.x = (event.clientX / innerWidth) * 2 - 1;
        pointer.y = (event.clientY / innerHeight) * 2 - 1;
        wake();
      }
      const observer = new ResizeObserver(resize);
      observer.observe(box);
      addEventListener("scroll", wake, { passive: true });
      addEventListener("pointermove", onPointer, { passive: true });
      stage = target();
      resize();
      cleanup = () => {
        cancelAnimationFrame(frame);
        observer.disconnect();
        removeEventListener("scroll", wake);
        removeEventListener("pointermove", onPointer);
        geometry.dispose();
        material.dispose();
        renderer.dispose();
        renderer.domElement.remove();
      };
    });
    return () => {
      stopped = true;
      cleanup();
    };
  }, []);

  return (
    <div ref={track} className="relative">
      <div ref={holder} aria-hidden="true" className="pointer-events-none sticky top-16 h-[calc(100dvh-8rem)] w-full xl:h-[calc(100dvh-4rem)] [&>canvas]:size-full">
        <div ref={words}>
          {slides.flatMap((slide, i) => slide.labels.map((x) => <span key={`${i}${x.text}`} data-slide={i} data-at={x.at.join()} className="absolute left-0 top-0 whitespace-nowrap rounded-lg bg-card px-2.5 py-1 text-sm font-semibold opacity-0">{x.text}</span>))}
        </div>
      </div>
      <div className="relative -mt-[calc(100dvh-8rem)] xl:-mt-[calc(100dvh-4rem)]">
        {slides.map((slide, i) => {
          return (
            <section key={slide.title} className="mx-auto flex min-h-[calc(100dvh-8rem)] max-w-7xl xl:min-h-[calc(100dvh-4rem)] items-end px-5 pb-10 md:px-8 lg:items-center lg:pb-0">
              <div className="lg:w-[40%]">
                <h2 className="text-3xl font-medium leading-[1.05] md:text-5xl">{slide.title}</h2>
                <p className="mt-4 max-w-[46ch] leading-7 md:mt-5 md:text-lg md:leading-8 text-soft">{slide.body}</p>
                {i === slides.length - 1 && (
                  <div className="mt-7 flex flex-wrap gap-3">
                    {actions.map((action, j) => (
                      <Link key={action.href} href={action.href} className={j ? "btn-soft" : "btn"}>
                        {action.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
