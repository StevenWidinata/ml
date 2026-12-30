"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, type ReactNode } from "react";
import { Icon, type IconName } from "@/components/ui/icons";

export type NavItem = { href: string; label: string; /** For the narrow bar on phones. */ short: string; icon: IconName; /** The header has no room for it below 1440 px. */ wideOnly?: boolean };

function useHere() {
  const path = usePathname();
  return (href: string) => (path === href || path.startsWith(`${href}/`) ? ("page" as const) : undefined);
}

/** Wide screens: every section in the header. */
export function TopNav({ items, label }: { items: NavItem[]; label: string }) {
  const here = useHere();
  return (
    <nav aria-label={label} className="ml-3 hidden flex-1 gap-0.5 xl:flex">
      {items.map((item) => (
        <Link key={item.href} href={item.href} aria-current={here(item.href)} className={`${item.wideOnly ? "max-[1439px]:hidden" : ""} flex h-12 items-center gap-2 rounded-xl px-3 text-sm font-medium text-press transition-colors hover:bg-press-tint aria-[current=page]:bg-press aria-[current=page]:text-white`}>
          <Icon name={item.icon} />
          <span className="whitespace-nowrap">{item.short}</span>
        </Link>
      ))}
    </nav>
  );
}

/** Phones and tablets: four sections under the thumb, the rest one tap away. */
export function BottomNav({ items, label, more, children }: { items: NavItem[]; label: string; more: string; children: ReactNode }) {
  const here = useHere();
  const sheet = useRef<HTMLDivElement>(null);
  const rest = items.slice(4);
  const tab = "flex min-w-0 flex-1 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl text-xs font-medium text-press transition-colors active:bg-press-tint aria-[current=page]:bg-press aria-[current=page]:text-white";
  return (
    <div className="xl:hidden">
      <div ref={sheet} id="more" popover="auto" className="inset-auto inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] m-0 w-full max-w-none rounded-t-2xl border-t-2 border-press bg-card p-3 text-ink shadow-[0_-12px_32px_rgb(43_42_51/0.18)]">
        <nav aria-label={more}>
          {rest.map((item) => (
            <Link key={item.href} href={item.href} aria-current={here(item.href)} onClick={() => sheet.current?.hidePopover()} className="flex min-h-12 items-center gap-3 rounded-xl px-3 text-lg font-medium text-press aria-[current=page]:bg-press aria-[current=page]:text-white">
              <Icon name={item.icon} />
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="mt-2 flex flex-wrap justify-between gap-2 border-t border-hair pt-3">{children}</div>
      </div>
      <nav aria-label={label} className="fixed inset-x-0 bottom-0 z-30 border-t border-hair bg-card pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto flex h-16 max-w-xl gap-1 p-1">
          {items.slice(0, 4).map((item) => (
            <Link key={item.href} href={item.href} aria-current={here(item.href)} className={tab}>
              <Icon name={item.icon} />
              {item.short}
            </Link>
          ))}
          <button type="button" popoverTarget="more" aria-current={rest.some((item) => here(item.href)) ? "page" : undefined} className={tab}>
            <Icon name="more" />
            {more}
          </button>
        </div>
      </nav>
    </div>
  );
}
