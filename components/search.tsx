"use client";

import { Icon } from "@/components/ui/icons";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";

export type SearchItem = { title: string; detail: string; href: string };
type Labels = { search: string; hint: string; none: string; close: string };

export function Search({ items, labels }: { items: SearchItem[]; labels: Labels }) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (!dialog.current?.open) dialog.current?.showModal();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const found = items.filter((item) => words.every((word) => `${item.title} ${item.detail}`.toLowerCase().includes(word))).slice(0, 8);

  function go(href: string) {
    dialog.current?.close();
    router.push(href);
  }
  function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (found[0]) go(found[0].href);
  }

  return (
    <>
      <button type="button" onClick={() => dialog.current?.showModal()} className="font-medium text-press hover:underline underline-offset-4 flex h-12 cursor-pointer items-center gap-2 rounded-lg px-3 text-sm">
        <Icon name="search" />
        {labels.search}
        <kbd className="hidden rounded border border-hair px-1.5 font-sans text-xs leading-5 text-muted lg:inline">Ctrl K</kbd>
      </button>
      <dialog
        ref={dialog}
        aria-label={labels.search}
        onClose={() => setQuery("")}
        onClick={(event) => event.target === dialog.current && dialog.current?.close()}
        className="mx-auto mt-[12dvh] w-[min(36rem,calc(100vw-2rem))] overscroll-contain rounded-2xl border border-hair bg-card p-0 text-ink backdrop:bg-black/60"
      >
        <form onSubmit={onSubmit} className="flex items-center border-b border-hair pr-2">
          <input autoFocus type="search" value={query} onChange={(event) => setQuery(event.target.value)} aria-label={labels.hint} placeholder={labels.hint} className="h-14 min-w-0 flex-1 bg-transparent px-5 text-base placeholder:text-muted focus-visible:outline-none" />
          <button type="button" onClick={() => dialog.current?.close()} className="h-12 cursor-pointer rounded-lg px-3 text-sm font-medium text-press">
            {labels.close}
          </button>
        </form>
        <ul className="max-h-[55dvh] overflow-y-auto p-2" aria-live="polite">
          {found.map((item) => (
            <li key={item.href + item.title}>
              <button type="button" onClick={() => go(item.href)} className="w-full cursor-pointer rounded-lg px-3 py-2 text-left transition-colors hover:bg-press-tint">
                <span className="block font-medium text-press">{item.title}</span>
                <span className="block truncate text-sm text-muted">{item.detail}</span>
              </button>
            </li>
          ))}
          {!found.length && <li className="px-3 py-6 text-sm text-muted">{labels.none}</li>}
        </ul>
      </dialog>
    </>
  );
}
