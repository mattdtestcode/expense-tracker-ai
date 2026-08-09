import type { ReactNode } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";
import clsx from "clsx";

interface StatTileProps {
  label: string;
  value: string;
  icon: ReactNode;
  accentVar?: string;
  delta?: {
    value: number; // signed percent
    goodDirection: "up" | "down";
    periodLabel: string;
  };
  subtext?: string;
}

export function StatTile({ label, value, icon, accentVar, delta, subtext }: StatTileProps) {
  const isUp = delta ? delta.value > 0 : false;
  const isFlat = delta ? Math.abs(delta.value) < 0.05 : true;
  const isGood = delta && !isFlat ? (isUp ? delta.goodDirection === "up" : delta.goodDirection === "down") : null;

  return (
    <div className="rounded-xl border border-black/[0.06] bg-[var(--surface-1)] p-4 dark:border-white/[0.08]">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-[var(--text-secondary)]">{label}</span>
        <span
          className="flex h-8 w-8 items-center justify-center rounded-lg"
          style={{
            backgroundColor: `color-mix(in srgb, ${accentVar ?? "var(--series-1)"} 12%, transparent)`,
            color: accentVar ?? "var(--series-1)",
          }}
        >
          {icon}
        </span>
      </div>
      <div className="mt-3 text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
        {value}
      </div>
      {delta && !isFlat && (
        <div className="mt-1.5 flex items-center gap-1 text-xs font-medium">
          <span
            className={clsx(
              "flex items-center gap-0.5",
              isGood ? "text-[var(--success-text)]" : "text-red-600 dark:text-red-400"
            )}
          >
            {isUp ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />}
            {Math.abs(delta.value).toFixed(0)}%
          </span>
          <span className="text-[var(--text-muted)]">vs {delta.periodLabel}</span>
        </div>
      )}
      {subtext && <p className="mt-1.5 text-xs text-[var(--text-muted)]">{subtext}</p>}
    </div>
  );
}
