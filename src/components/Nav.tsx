"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Dashboard" },
  { href: "/todo", label: "Daily To-Do" },
  { href: "/creators", label: "Creators" },
  { href: "/creators/new", label: "Add Creator" },
  { href: "/stats", label: "Stats" },
];

export default function Nav() {
  const pathname = usePathname();

  return (
    <header className="border-b border-black/10 dark:border-white/10 sticky top-0 z-10 bg-[var(--background)]/90 backdrop-blur">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center gap-1 h-14 overflow-x-auto">
        <span className="font-semibold text-sm mr-4 whitespace-nowrap">📋 Outreach Tracker</span>
        <nav className="flex items-center gap-1">
          {links.map((link) => {
            const active =
              link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`px-3 py-1.5 rounded-md text-sm whitespace-nowrap transition-colors ${
                  active
                    ? "bg-black/90 text-white dark:bg-white dark:text-black"
                    : "hover:bg-black/5 dark:hover:bg-white/10 text-black/70 dark:text-white/70"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
