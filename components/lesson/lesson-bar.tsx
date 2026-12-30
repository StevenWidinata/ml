"use client";

import { useEffect, useState } from "react";

/** Shows how far you are in the lesson, and jumps to any part. */
export function LessonBar({ parts, label }: { parts: { id: string; name: string }[]; label: string }) {
  const [at, setAt] = useState(0);
  useEffect(() => {
    const onScroll = () => {
      const line = innerHeight * 0.45;
      let now = 0;
      parts.forEach((p, i) => {
        if ((document.getElementById(p.id)?.getBoundingClientRect().top ?? Infinity) < line) now = i;
      });
      setAt(now);
    };
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, [parts]);
  return (
    <nav aria-label={label} className="sticky top-16 z-20 border-b border-hair bg-page">
      <ol className="mx-auto flex max-w-6xl gap-1 px-4 sm:gap-1.5 md:px-8">
        {parts.map((p, i) => (
          <li key={p.id} className="min-w-0 flex-1">
            <a href={`#${p.id}`} aria-current={i === at ? "step" : undefined} className="flex h-12 flex-col justify-center gap-1 text-xs font-medium sm:text-sm text-press aria-[current=step]:font-semibold aria-[current=step]:underline aria-[current=step]:underline-offset-4">
              <span aria-hidden="true" className={`h-1.5 rounded-full transition-colors ${i <= at ? "bg-press" : "bg-press/20"}`} />
              <span className="whitespace-nowrap text-center">{p.name}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
