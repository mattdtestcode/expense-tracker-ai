import type { Category } from "@/lib/types";

export type ExportFormat = "csv" | "json" | "pdf";

export interface ExportFilters {
  dateFrom: string; // ISO yyyy-mm-dd; "" = no lower bound
  dateTo: string; // ISO yyyy-mm-dd; "" = no upper bound
  categories: Category[]; // expenses whose category is in this list are included
}

export interface ExportRequest extends ExportFilters {
  format: ExportFormat;
  filename: string; // base name, no extension
}

export const EXPORT_FORMAT_META: Record<ExportFormat, { label: string; extension: string; mimeType: string }> = {
  csv: { label: "CSV", extension: "csv", mimeType: "text/csv;charset=utf-8;" },
  json: { label: "JSON", extension: "json", mimeType: "application/json;charset=utf-8;" },
  pdf: { label: "PDF", extension: "pdf", mimeType: "application/pdf" },
};
