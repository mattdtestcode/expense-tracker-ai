"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Receipt, WalletCards, Cloud } from "lucide-react";
import clsx from "clsx";

const LINKS = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/expenses", label: "Expenses", icon: Receipt },
  { href: "/export", label: "Export Hub", icon: Cloud },
];

export function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-black/[0.06] bg-[var(--surface-1)]/90 backdrop-blur-md dark:border-white/[0.08]">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2 font-semibold text-[var(--text-primary)]">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--series-1)] text-white">
            <WalletCards className="h-4.5 w-4.5" strokeWidth={2.25} />
          </span>
          <span className="text-[15px] tracking-tight">Clarity</span>
        </Link>

        <nav className="flex items-center gap-1 rounded-full border border-black/[0.06] bg-black/[0.02] p-1 dark:border-white/[0.08] dark:bg-white/[0.03]">
          {LINKS.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={clsx(
                  "flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-[var(--surface-1)] text-[var(--text-primary)] shadow-sm"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                )}
              >
                <Icon className="h-4 w-4" />
                <span className="hidden sm:inline">{label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
