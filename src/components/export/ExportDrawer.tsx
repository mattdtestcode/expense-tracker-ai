"use client";

import { useEffect, useMemo, useState } from "react";
import { Download, Loader2, CalendarRange } from "lucide-react";
import { Drawer } from "@/components/ui/Drawer";
import { FormatSelector } from "./FormatSelector";
import { CategoryPicker } from "./CategoryPicker";
import { ExportPreviewTable } from "./ExportPreviewTable";
import { CATEGORIES, type Category, type Expense } from "@/lib/types";
import { formatCurrency } from "@/lib/format";
import { filterExpensesForExport, sumExpenseAmounts } from "@/lib/export/filterExpenses";
import { buildExportBlob, buildDefaultFilename, sanitizeFilename, triggerDownload } from "@/lib/export/formatters";
import { DATE_RANGE_PRESETS } from "@/lib/export/presets";
import type { ExportFormat } from "@/lib/export/types";
import { useToast } from "@/context/ToastContext";

const MIN_EXPORT_DURATION_MS = 500;

const inputClass =
  "w-full rounded-lg border border-black/10 bg-[var(--surface-1)] px-3 py-2 text-sm text-[var(--text-primary)] outline-none focus:ring-2 focus:ring-[var(--series-1)]/40 dark:border-white/10";

interface ExportDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  expenses: Expense[];
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function ExportDrawer({ isOpen, onClose, expenses }: ExportDrawerProps) {
  const { showToast } = useToast();

  const [format, setFormat] = useState<ExportFormat>("csv");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [activePresetId, setActivePresetId] = useState("all-time");
  const [selectedCategories, setSelectedCategories] = useState<Category[]>([...CATEGORIES]);
  const [filename, setFilename] = useState(buildDefaultFilename());
  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setFormat("csv");
    setDateFrom("");
    setDateTo("");
    setActivePresetId("all-time");
    setSelectedCategories([...CATEGORIES]);
    setFilename(buildDefaultFilename());
    setIsExporting(false);
  }, [isOpen]);

  const filteredExpenses = useMemo(
    () =>
      filterExpensesForExport(expenses, {
        dateFrom,
        dateTo,
        categories: selectedCategories,
      }),
    [expenses, dateFrom, dateTo, selectedCategories]
  );

  const total = useMemo(() => sumExpenseAmounts(filteredExpenses), [filteredExpenses]);

  function applyPreset(presetId: string) {
    const preset = DATE_RANGE_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    const { dateFrom: from, dateTo: to } = preset.range();
    setDateFrom(from);
    setDateTo(to);
    setActivePresetId(presetId);
  }

  async function handleExport() {
    if (filteredExpenses.length === 0 || isExporting) return;
    setIsExporting(true);
    try {
      const [blob] = await Promise.all([buildExportBlob(filteredExpenses, format), wait(MIN_EXPORT_DURATION_MS)]);
      triggerDownload(blob, filename, format);
      showToast(
        `Exported ${filteredExpenses.length} expense${filteredExpenses.length === 1 ? "" : "s"} as ${format.toUpperCase()}.`
      );
      onClose();
    } catch {
      showToast("Export failed. Please try again.", "error");
    } finally {
      setIsExporting(false);
    }
  }

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      title="Export data"
      subtitle="Choose a format, filter your records, and download."
      footer={
        <div className="flex items-center justify-between gap-3">
          <div className="text-sm text-[var(--text-secondary)]">
            <span className="font-semibold text-[var(--text-primary)]">{filteredExpenses.length}</span> record
            {filteredExpenses.length === 1 ? "" : "s"} &middot; {formatCurrency(total)}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isExporting}
              className="rounded-lg border border-black/10 px-4 py-2 text-sm font-medium text-[var(--text-primary)] hover:bg-black/[0.03] disabled:opacity-50 dark:border-white/10 dark:hover:bg-white/[0.05]"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleExport}
              disabled={filteredExpenses.length === 0 || isExporting}
              className="flex min-w-[132px] items-center justify-center gap-1.5 rounded-lg bg-[var(--series-1)] px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isExporting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Exporting…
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
      }
    >
      <div className="space-y-6">
        <FormatSelector value={format} onChange={setFormat} />

        <div>
          <span className="mb-2 flex items-center gap-1.5 text-sm font-medium text-[var(--text-primary)]">
            <CalendarRange className="h-3.5 w-3.5" />
            Date range
          </span>
          <div className="mb-2 flex flex-wrap gap-1.5">
            {DATE_RANGE_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset.id)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  activePresetId === preset.id
                    ? "bg-[var(--series-1)] text-white"
                    : "bg-black/[0.04] text-[var(--text-secondary)] hover:bg-black/[0.08] dark:bg-white/[0.06] dark:hover:bg-white/[0.1]"
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => {
                setDateFrom(e.target.value);
                setActivePresetId("custom");
              }}
              className={inputClass}
              aria-label="From date"
            />
            <span className="text-sm text-[var(--text-secondary)]">to</span>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => {
                setDateTo(e.target.value);
                setActivePresetId("custom");
              }}
              className={inputClass}
              aria-label="To date"
            />
          </div>
        </div>

        <CategoryPicker selected={selectedCategories} onChange={setSelectedCategories} />

        <div>
          <label htmlFor="export-filename" className="mb-2 block text-sm font-medium text-[var(--text-primary)]">
            Filename
          </label>
          <div className="flex items-center gap-2">
            <input
              id="export-filename"
              type="text"
              value={filename}
              onChange={(e) => setFilename(e.target.value)}
              className={inputClass}
              placeholder="expenses-export"
            />
            <span className="whitespace-nowrap text-sm text-[var(--text-secondary)]">
              .{format}
            </span>
          </div>
          {sanitizeFilename(filename) !== filename.trim() && filename.trim().length > 0 && (
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Will be saved as &ldquo;{sanitizeFilename(filename)}.{format}&rdquo;
            </p>
          )}
        </div>

        <div>
          <span className="mb-2 block text-sm font-medium text-[var(--text-primary)]">Preview</span>
          <ExportPreviewTable expenses={filteredExpenses} />
        </div>
      </div>
    </Drawer>
  );
}
