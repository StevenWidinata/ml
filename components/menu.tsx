"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";

export type NavItem = { href: string; label: string };

/** Inline links on wide screens, a sheet under the header on small ones. */
export function Menu({ items, label }: { items: NavItem[]; label: string }) {
  const path = usePathname();
  const sheet = useRef<HTMLDivElement>(null);
  const links = (className: string) => items.map((item) => {
    const here = path.startsWith(item.href);
    return (
      <Link key={item.href} href={item.href} aria-current={here ? "page" : undefined} onClick={() => sheet.current?.matches(":popover-open") && sheet.current.hidePopover()} className={`flex items-center rounded-lg text-soft transition-colors hover:text-paper aria-[current=page]:text-lamp ${className}`}>
        {item.label}
      </Link>
    );
  });
  return (
    <>
      <nav aria-label={label} className="ml-4 hidden flex-1 lg:flex">{links("h-11 px-3 text-sm")}</nav>
      <button type="button" popoverTarget="menu" className="ml-1 h-11 cursor-pointer rounded-lg px-3 text-sm text-soft transition-colors hover:text-paper lg:hidden">{label}</button>
      <span className="flex-1 lg:hidden" />
      <div ref={sheet} id="menu" popover="auto" className="inset-x-0 top-16 m-0 w-full max-w-none border-b border-hair bg-room p-3 text-paper shadow-[0_24px_48px_rgb(0_0_0/0.5)]">
        <nav aria-label={label}>{links("min-h-12 px-3 text-lg")}</nav>
      </div>
    </>
  );
}
