"use client";

import { useMemo, useState } from "react";
import { Download, Loader2, FileSpreadsheet, Braces, FileType } from "lucide-react";
import type { Expense } from "@/lib/types";
import type { ExportFileFormat, HistoryEntry } from "@/lib/cloud/types";
import { EXPORT_TEMPLATES } from "@/lib/cloud/templates";
import { buildExportBlob, buildFlatRows, triggerDownload } from "@/lib/cloud/buildExport";
import { randomId } from "@/lib/cloud/simulate";
import { formatCurrency } from "@/lib/format";
import { useToast } from "@/context/ToastContext";

const FORMATS: { value: ExportFileFormat; label: string; icon: typeof FileSpreadsheet }[] = [
  { value: "csv", label: "CSV", icon: FileSpreadsheet },
  { value: "json", label: "JSON", icon: Braces },
  { value: "pdf", label: "PDF", icon: FileType },
];

interface QuickExportPanelProps {
  expenses: Expense[];
  onRecordHistory: (entry: HistoryEntry) => void;
}

export function QuickExportPanel({ expenses, onRecordHistory }: QuickExportPanelProps) {
  const { showToast } = useToast();
  const [templateId, setTemplateId] = useState(EXPORT_TEMPLATES[0].id);
  const [format, setFormat] = useState<ExportFileFormat>("csv");
  const [isExporting, setIsExporting] = useState(false);

  const template = useMemo(
    () => EXPORT_TEMPLATES.find((t) => t.id === templateId) ?? EXPORT_TEMPLATES[0],
    [templateId]
  );

  const preview = useMemo(() => {
    const rows = buildFlatRows(expenses, template);
    return { count: rows.length, total: rows.reduce((sum, e) => sum + e.amount, 0) };
  }, [expenses, template]);

  async function handleExport() {
    if (preview.count === 0 || isExporting) return;
    setIsExporting(true);
    try {
      const blob = await buildExportBlob(expenses, template, format);
      triggerDownload(blob, template.name.toLowerCase().replace(/\s+/g, "-"), format);
      onRecordHistory({
        id: randomId("hist_"),
        type: "download",
        label: `${template.name} (.${format})`,
        meta: `${preview.count} record${preview.count === 1 ? "" : "s"} · ${formatCurrency(preview.total)}`,
        timestamp: new Date().toISOString(),
      });
      showToast(`${template.name} downloaded as ${format.toUpperCase()}.`);
    } catch {
      showToast("Export failed. Please try again.", "error");
    } finally {
      setIsExporting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-base font-semibold text-[var(--text-primary)]">Choose a template</h2>
        <p className="mt-0.5 text-sm text-[var(--text-secondary)]">
          Pre-built report shapes for common purposes.
        </p>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {EXPORT_TEMPLATES.map((t) => {
            const Icon = t.icon;
            const isActive = t.id === templateId;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTemplateId(t.id)}
                aria-pressed={isActive}
                className={`flex items-start gap-3 rounded-xl border p-4 text-left transition-colors ${
                  isActive
                    ? "border-transparent bg-[var(--series-1)]/10 ring-1 ring-[var(--series-1)]/50"
                    : "border-black/[0.06] hover:bg-black/[0.02] dark:border-white/[0.08] dark:hover:bg-white/[0.03]"
                }`}
              >
                <span
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
                  style={{
                    backgroundColor: "color-mix(in srgb, var(--series-1) 12%, transparent)",
                    color: "var(--series-1)",
                  }}
                >
                  <Icon className="h-4.5 w-4.5" />
                </span>
                <span>
                  <span className="block text-sm font-semibold text-[var(--text-primary)]">{t.name}</span>
                  <span className="mt-0.5 block text-xs text-[var(--text-secondary)]">{t.description}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <h2 className="text-base font-semibold text-[var(--text-primary)]">Format</h2>
        <div className="mt-3 flex gap-2">
          {FORMATS.map(({ value, label, icon: Icon }) => {
            const isActive = format === value;
            return (
              <button
                key={value}
                type="button"
                onClick={() => setFormat(value)}
                aria-pressed={isActive}
                className={`flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? "border-transparent bg-[var(--series-1)] text-white"
                    : "border-black/10 text-[var(--text-primary)] hover:bg-black/[0.03] dark:border-white/10 dark:hover:bg-white/[0.05]"
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-between rounded-xl border border-black/[0.06] bg-black/[0.015] px-4 py-3 dark:border-white/[0.08] dark:bg-white/[0.02]">
        <div className="text-sm text-[var(--text-secondary)]">
          <span className="font-semibold text-[var(--text-primary)]">{preview.count}</span> record
          {preview.count === 1 ? "" : "s"} &middot; {formatCurrency(preview.total)}
        </div>
        <button
          type="button"
          onClick={handleExport}
          disabled={preview.count === 0 || isExporting}
          className="flex min-w-[150px] items-center justify-center gap-1.5 rounded-lg bg-[var(--series-1)] px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isExporting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Generating…
            </>
          ) : (
            <>
              <Download className="h-4 w-4" />
              Export {format.toUpperCase()}
            </>
          )}
        </button>
      </div>
    </div>
  );
}
