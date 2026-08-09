"use client";

import { useEffect, useState } from "react";
import { Zap, Mail, Plug, Link2, CalendarClock, History, Cloud, Sparkles } from "lucide-react";
import clsx from "clsx";
import { useExpenses } from "@/context/ExpensesContext";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { QuickExportPanel } from "@/components/cloud/QuickExportPanel";
import { EmailPanel } from "@/components/cloud/EmailPanel";
import { IntegrationsPanel } from "@/components/cloud/IntegrationsPanel";
import { SharePanel } from "@/components/cloud/SharePanel";
import { SchedulePanel } from "@/components/cloud/SchedulePanel";
import { HistoryPanel } from "@/components/cloud/HistoryPanel";
import { useToast } from "@/context/ToastContext";
import {
  DEFAULT_INTEGRATIONS,
  DEFAULT_SCHEDULE,
  appendHistory,
  loadHistory,
  loadIntegrations,
  loadSchedule,
  saveIntegrations,
  saveSchedule,
} from "@/lib/cloud/storage";
import type { HistoryEntry, IntegrationsState, ScheduleConfig } from "@/lib/cloud/types";

const TABS = [
  { id: "quick", label: "Quick Export", icon: Zap },
  { id: "email", label: "Email", icon: Mail },
  { id: "integrations", label: "Integrations", icon: Plug },
  { id: "share", label: "Share & QR", icon: Link2 },
  { id: "schedule", label: "Scheduled Backups", icon: CalendarClock },
  { id: "history", label: "History", icon: History },
] as const;

type TabId = (typeof TABS)[number]["id"];

export default function ExportHubPage() {
  const { expenses, isLoading, loadSampleData } = useExpenses();
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<TabId>("quick");

  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [integrations, setIntegrations] = useState<IntegrationsState>(DEFAULT_INTEGRATIONS);
  const [schedule, setSchedule] = useState<ScheduleConfig>(DEFAULT_SCHEDULE);

  // Defer localStorage reads to after mount so server and first-client render match.
  useEffect(() => {
    setHistory(loadHistory());
    setIntegrations(loadIntegrations());
    setSchedule(loadSchedule());
  }, []);

  function recordHistory(entry: HistoryEntry) {
    setHistory(appendHistory(entry));
  }

  function handleIntegrationsChange(next: IntegrationsState) {
    setIntegrations(next);
    saveIntegrations(next);
  }

  function handleScheduleChange(next: ScheduleConfig) {
    setSchedule(next);
    saveSchedule(next);
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--series-1)] text-white">
          <Cloud className="h-5 w-5" />
        </span>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">Export Hub</h1>
          <p className="mt-0.5 text-sm text-[var(--text-secondary)]">
            Send, sync, and share your expense data.
          </p>
        </div>
      </div>

      {isLoading ? (
        <Skeleton className="h-96 w-full rounded-xl" />
      ) : expenses.length === 0 ? (
        <EmptyState
          icon={<Sparkles className="h-6 w-6" />}
          title="Nothing to export yet"
          description="Add your first expense to unlock exporting, sharing, and cloud sync, or load sample data to explore the hub."
          action={
            <button
              type="button"
              onClick={() => {
                loadSampleData();
                showToast("Sample data loaded.");
              }}
              className="rounded-lg bg-[var(--series-1)] px-4 py-2 text-sm font-medium text-white hover:opacity-90"
            >
              Load sample data
            </button>
          }
        />
      ) : (
        <div className="flex flex-col gap-6 lg:flex-row">
          <nav className="flex shrink-0 gap-1 overflow-x-auto rounded-xl border border-black/[0.06] bg-[var(--surface-1)] p-1.5 dark:border-white/[0.08] lg:w-60 lg:flex-col lg:overflow-visible">
            {TABS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={clsx(
                  "flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors",
                  activeTab === id
                    ? "bg-[var(--series-1)]/10 text-[var(--series-1)]"
                    : "text-[var(--text-secondary)] hover:bg-black/[0.03] hover:text-[var(--text-primary)] dark:hover:bg-white/[0.05]"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {label}
                {id === "history" && history.length > 0 && (
                  <span className="ml-auto rounded-full bg-black/[0.06] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--text-secondary)] dark:bg-white/[0.08]">
                    {history.length}
                  </span>
                )}
              </button>
            ))}
          </nav>

          <div className="min-w-0 flex-1 rounded-xl border border-black/[0.06] bg-[var(--surface-1)] p-5 dark:border-white/[0.08]">
            {activeTab === "quick" && (
              <QuickExportPanel expenses={expenses} onRecordHistory={recordHistory} />
            )}
            {activeTab === "email" && <EmailPanel expenses={expenses} onRecordHistory={recordHistory} />}
            {activeTab === "integrations" && (
              <IntegrationsPanel
                expenses={expenses}
                integrations={integrations}
                onIntegrationsChange={handleIntegrationsChange}
                onRecordHistory={recordHistory}
              />
            )}
            {activeTab === "share" && <SharePanel onRecordHistory={recordHistory} />}
            {activeTab === "schedule" && (
              <SchedulePanel
                schedule={schedule}
                onScheduleChange={handleScheduleChange}
                integrations={integrations}
              />
            )}
            {activeTab === "history" && <HistoryPanel history={history} />}
          </div>
        </div>
      )}
    </div>
  );
}
