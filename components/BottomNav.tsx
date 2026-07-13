"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/", label: "Home" },
  { href: "/history", label: "History" },
  { href: "/log", label: "Log" },
] as const;

export default function BottomNav() {
  const pathname = usePathname();

  if (pathname === "/login") return null;

  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-neutral-100 bg-white/95 backdrop-blur">
      <ul className="mx-auto flex max-w-md items-stretch justify-around gap-1 px-3 py-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))]">
        {TABS.map((tab) => {
          const active =
            tab.href === "/" ? pathname === "/" : pathname.startsWith(tab.href);
          return (
            <li key={tab.href} className="flex-1">
              <Link
                href={tab.href}
                className={`font-display flex flex-col items-center rounded-2xl px-3 py-2 text-sm font-medium transition-all ${
                  active
                    ? "bg-coral-soft text-coral"
                    : "text-neutral-400 hover:text-neutral-600"
                }`}
              >
                {tab.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
