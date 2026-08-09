"use client";

import { useEffect, useState } from "react";
import { Download, Mail, RefreshCw, Link2, CalendarClock, History as HistoryIcon } from "lucide-react";
import type { HistoryEntry, HistoryEntryType } from "@/lib/cloud/types";
import { relativeTime } from "@/lib/cloud/simulate";
import { EmptyState } from "@/components/ui/EmptyState";

const TYPE_META: Record<HistoryEntryType, { icon: typeof Download; colorVar: string }> = {
  download: { icon: Download, colorVar: "var(--series-1)" },
  email: { icon: Mail, colorVar: "var(--series-5)" },
  sync: { icon: RefreshCw, colorVar: "var(--series-3)" },
  share: { icon: Link2, colorVar: "var(--series-4)" },
  schedule: { icon: CalendarClock, colorVar: "var(--series-2)" },
};

interface HistoryPanelProps {
  history: HistoryEntry[];
}

export function HistoryPanel({ history }: HistoryPanelProps) {
  const [, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 30000);
    return () => clearInterval(id);
  }, []);

  if (history.length === 0) {
    return (
      <EmptyState
        icon={<HistoryIcon className="h-6 w-6" />}
        title="No activity yet"
        description="Exports, emails, syncs, and shared links will show up here as you use the hub."
      />
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-base font-semibold text-[var(--text-primary)]">Export history</h2>
        <p className="mt-0.5 text-sm text-[var(--text-secondary)]">A record of everything sent from this hub.</p>
      </div>

      <ul className="divide-y divide-black/[0.05] overflow-hidden rounded-xl border border-black/[0.06] dark:divide-white/[0.06] dark:border-white/[0.08]">
        {history.map((entry) => {
          const { icon: Icon, colorVar } = TYPE_META[entry.type];
          return (
            <li key={entry.id} className="flex items-start gap-3 bg-[var(--surface-1)] p-4">
              <span
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                style={{
                  backgroundColor: `color-mix(in srgb, ${colorVar} 12%, transparent)`,
                  color: colorVar,
                }}
              >
                <Icon className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-[var(--text-primary)]">{entry.label}</p>
                <p className="mt-0.5 truncate text-xs text-[var(--text-secondary)]">{entry.meta}</p>
              </div>
              <span className="shrink-0 whitespace-nowrap text-xs text-[var(--text-muted)]">
                {relativeTime(entry.timestamp)}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
