"use client";

import { useEffect, useMemo, useState } from "react";
import { Info, CalendarClock } from "lucide-react";
import type { ExportFileFormat, IntegrationsState, ScheduleConfig, ScheduleDestination } from "@/lib/cloud/types";
import { EXPORT_TEMPLATES } from "@/lib/cloud/templates";
import { CLOUD_PROVIDERS } from "@/lib/cloud/providers";
import { computeNextRun } from "@/lib/cloud/nextRun";
import { useToast } from "@/context/ToastContext";

const inputClass =
  "w-full rounded-lg border border-black/10 bg-[var(--surface-1)] px-3 py-2 text-sm text-[var(--text-primary)] outline-none focus:ring-2 focus:ring-[var(--series-1)]/40 dark:border-white/10";

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const nextRunFormatter = new Intl.DateTimeFormat("en-US", { dateStyle: "full", timeStyle: "short" });

interface SchedulePanelProps {
  schedule: ScheduleConfig;
  onScheduleChange: (next: ScheduleConfig) => void;
  integrations: IntegrationsState;
}

export function SchedulePanel({ schedule, onScheduleChange, integrations }: SchedulePanelProps) {
  const { showToast } = useToast();
  const [draft, setDraft] = useState<ScheduleConfig>(schedule);

  // The page loads the persisted schedule asynchronously after mount (to stay
  // SSR-safe), so re-sync the draft once that real value arrives.
  useEffect(() => {
    setDraft(schedule);
  }, [schedule]);

  const nextRun = useMemo(
    () => (draft.enabled ? computeNextRun(draft) : null),
    [draft]
  );

  const destinationNeedsConnection =
    draft.destination !== "download" &&
    draft.destination !== "email" &&
    !integrations[draft.destination]?.connected;

  function patch(changes: Partial<ScheduleConfig>) {
    setDraft((prev) => ({ ...prev, ...changes }));
  }

  function handleSave() {
    onScheduleChange(draft);
    showToast(draft.enabled ? "Backup schedule saved." : "Automatic backups turned off.");
  }

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-[var(--text-primary)]">Scheduled backups</h2>
          <p className="mt-0.5 text-sm text-[var(--text-secondary)]">
            Automatically generate and deliver a report on a recurring basis.
          </p>
        </div>
        <button
          type="button"
          onClick={() => patch({ enabled: !draft.enabled })}
          role="switch"
          aria-checked={draft.enabled}
          className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
            draft.enabled ? "bg-[var(--series-1)]" : "bg-black/15 dark:bg-white/15"
          }`}
        >
          <span
            className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
              draft.enabled ? "translate-x-[22px]" : "translate-x-0.5"
            }`}
          />
        </button>
      </div>

      <fieldset disabled={!draft.enabled} className="space-y-4 disabled:opacity-50">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]">Frequency</label>
            <select
              value={draft.frequency}
              onChange={(e) => patch({ frequency: e.target.value as ScheduleConfig["frequency"] })}
              className={inputClass}
            >
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
            </select>
          </div>

          {draft.frequency === "weekly" && (
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]">On</label>
              <select
                value={draft.dayOfWeek}
                onChange={(e) => patch({ dayOfWeek: Number(e.target.value) })}
                className={inputClass}
              >
                {WEEKDAYS.map((day, i) => (
                  <option key={day} value={i}>
                    {day}
                  </option>
                ))}
              </select>
            </div>
          )}

          {draft.frequency === "monthly" && (
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]">
                Day of month
              </label>
              <input
                type="number"
                min={1}
                max={28}
                value={draft.dayOfMonth}
                onChange={(e) => patch({ dayOfMonth: Math.min(28, Math.max(1, Number(e.target.value) || 1)) })}
                className={inputClass}
              />
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]">Time</label>
            <input
              type="time"
              value={draft.time}
              onChange={(e) => patch({ time: e.target.value })}
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]">Report</label>
            <select
              value={draft.templateId}
              onChange={(e) => patch({ templateId: e.target.value })}
              className={inputClass}
            >
              {EXPORT_TEMPLATES.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]">Format</label>
            <select
              value={draft.format}
              onChange={(e) => patch({ format: e.target.value as ExportFileFormat })}
              className={inputClass}
            >
              <option value="csv">CSV</option>
              <option value="json">JSON</option>
              <option value="pdf">PDF</option>
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]">Destination</label>
            <select
              value={draft.destination}
              onChange={(e) => patch({ destination: e.target.value as ScheduleDestination })}
              className={inputClass}
            >
              <option value="download">Download to device</option>
              <option value="email">Email</option>
              {CLOUD_PROVIDERS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {destinationNeedsConnection && (
          <p className="flex items-start gap-1.5 text-xs text-amber-600 dark:text-amber-400">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            This destination isn&apos;t connected yet — connect it from the Integrations tab first.
          </p>
        )}
      </fieldset>

      {draft.enabled && nextRun && (
        <div className="flex items-center gap-2 rounded-xl border border-black/[0.06] bg-black/[0.015] px-4 py-3 text-sm text-[var(--text-secondary)] dark:border-white/[0.08] dark:bg-white/[0.02]">
          <CalendarClock className="h-4 w-4 shrink-0 text-[var(--series-1)]" />
          Next backup: <span className="font-medium text-[var(--text-primary)]">{nextRunFormatter.format(nextRun)}</span>
        </div>
      )}

      <button
        type="button"
        onClick={handleSave}
        className="rounded-lg bg-[var(--series-1)] px-4 py-2 text-sm font-medium text-white hover:opacity-90"
      >
        Save schedule
      </button>

      <p className="flex items-start gap-1.5 text-xs text-[var(--text-muted)]">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        Demo mode: this saves your preferences, but there&apos;s no background service running in this app to
        actually fire the backup while it&apos;s closed.
      </p>
    </div>
  );
}
