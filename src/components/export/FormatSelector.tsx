"use client";

import { FileSpreadsheet, Braces, FileType } from "lucide-react";
import type { ExportFormat } from "@/lib/export/types";

interface FormatOption {
  value: ExportFormat;
  label: string;
  description: string;
  icon: typeof FileSpreadsheet;
}

const FORMAT_OPTIONS: FormatOption[] = [
  { value: "csv", label: "CSV", description: "Spreadsheet-ready", icon: FileSpreadsheet },
  { value: "json", label: "JSON", description: "For developers", icon: Braces },
  { value: "pdf", label: "PDF", description: "Formatted report", icon: FileType },
];

interface FormatSelectorProps {
  value: ExportFormat;
  onChange: (format: ExportFormat) => void;
}

export function FormatSelector({ value, onChange }: FormatSelectorProps) {
  return (
    <div>
      <span className="mb-2 block text-sm font-medium text-[var(--text-primary)]">Format</span>
      <div className="grid grid-cols-3 gap-2">
        {FORMAT_OPTIONS.map((option) => {
          const Icon = option.icon;
          const isActive = value === option.value;
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => onChange(option.value)}
              aria-pressed={isActive}
              className={`flex flex-col items-center gap-1.5 rounded-xl border px-3 py-3 text-center transition-colors ${
                isActive
                  ? "border-transparent bg-[var(--series-1)] text-white shadow-sm"
                  : "border-black/10 text-[var(--text-primary)] hover:bg-black/[0.03] dark:border-white/10 dark:hover:bg-white/[0.05]"
              }`}
            >
              <Icon className="h-5 w-5" />
              <span className="text-sm font-semibold">{option.label}</span>
              <span className={`text-[11px] ${isActive ? "text-white/80" : "text-[var(--text-secondary)]"}`}>
                {option.description}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
