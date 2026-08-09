"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Receipt, WalletCards, Download } from "lucide-react";
import clsx from "clsx";
import { useExpenses } from "@/context/ExpensesContext";
import { ExportDrawer } from "@/components/export/ExportDrawer";

const LINKS = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/expenses", label: "Expenses", icon: Receipt },
];

export function Navbar() {
  const pathname = usePathname();
  const { expenses, isLoading } = useExpenses();
  const [isExportOpen, setIsExportOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-black/[0.06] bg-[var(--surface-1)]/90 backdrop-blur-md dark:border-white/[0.08]">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2 font-semibold text-[var(--text-primary)]">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--series-1)] text-white">
            <WalletCards className="h-4.5 w-4.5" strokeWidth={2.25} />
          </span>
          <span className="text-[15px] tracking-tight">Clarity</span>
        </Link>

        <div className="flex items-center gap-3">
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

          {!isLoading && expenses.length > 0 && (
            <button
              type="button"
              onClick={() => setIsExportOpen(true)}
              className="flex items-center gap-1.5 rounded-lg border border-black/10 px-3 py-1.5 text-sm font-medium text-[var(--text-primary)] hover:bg-black/[0.03] dark:border-white/10 dark:hover:bg-white/[0.05]"
            >
              <Download className="h-4 w-4" />
              <span className="hidden sm:inline">Export</span>
            </button>
          )}
        </div>
      </div>

      <ExportDrawer isOpen={isExportOpen} onClose={() => setIsExportOpen(false)} expenses={expenses} />
    </header>
  );
}
