import type { Expense } from "@/lib/types";
import { formatCurrency, formatDate } from "@/lib/format";
import { EXPORT_FORMAT_META, type ExportFormat } from "./types";

function escapeCsvField(field: string): string {
  if (/[",\n]/.test(field)) {
    return `"${field.replace(/"/g, '""')}"`;
  }
  return field;
}

export function buildCsv(expenses: Expense[]): string {
  const header = ["Date", "Category", "Amount", "Description"];
  const rows = expenses.map((e) => [e.date, e.category, e.amount.toFixed(2), e.description]);
  return [header, ...rows].map((row) => row.map(escapeCsvField).join(",")).join("\r\n");
}

export function buildJson(expenses: Expense[]): string {
  const payload = {
    exportedAt: new Date().toISOString(),
    recordCount: expenses.length,
    totalAmount: Number(expenses.reduce((sum, e) => sum + e.amount, 0).toFixed(2)),
    expenses: expenses.map((e) => ({
      date: e.date,
      category: e.category,
      amount: e.amount,
      description: e.description,
    })),
  };
  return JSON.stringify(payload, null, 2);
}

export async function buildPdf(expenses: Expense[], title = "Expense Report"): Promise<Blob> {
  const [{ jsPDF }, autoTableModule] = await Promise.all([
    import("jspdf"),
    import("jspdf-autotable"),
  ]);
  const autoTable = autoTableModule.default;

  const doc = new jsPDF({ orientation: "portrait", unit: "pt", format: "a4" });
  const total = expenses.reduce((sum, e) => sum + e.amount, 0);
  const generatedOn = new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date());

  doc.setFontSize(16);
  doc.setFont("helvetica", "bold");
  doc.text(title, 40, 46);

  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(110);
  doc.text(`Generated ${generatedOn}`, 40, 64);
  doc.text(`${expenses.length} record${expenses.length === 1 ? "" : "s"} · ${formatCurrency(total)} total`, 40, 78);
  doc.setTextColor(20);

  autoTable(doc, {
    startY: 96,
    head: [["Date", "Category", "Amount", "Description"]],
    body: expenses.map((e) => [formatDate(e.date), e.category, formatCurrency(e.amount), e.description]),
    styles: { fontSize: 9, cellPadding: 6 },
    headStyles: { fillColor: [37, 99, 235], textColor: 255, fontStyle: "bold" },
    alternateRowStyles: { fillColor: [246, 247, 249] },
    columnStyles: {
      2: { halign: "right" },
    },
    margin: { left: 40, right: 40 },
  });

  return doc.output("blob");
}

export function sanitizeFilename(name: string): string {
  const trimmed = name.trim().replace(/[\\/:*?"<>|]+/g, "-");
  return trimmed.length > 0 ? trimmed.slice(0, 80) : "export";
}

export function buildDefaultFilename(): string {
  const stamp = new Date().toISOString().slice(0, 10);
  return `expenses-export-${stamp}`;
}

export function triggerDownload(blob: Blob, filenameBase: string, format: ExportFormat): void {
  const { extension } = EXPORT_FORMAT_META[format];
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${sanitizeFilename(filenameBase)}.${extension}`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export async function buildExportBlob(expenses: Expense[], format: ExportFormat): Promise<Blob> {
  const { mimeType } = EXPORT_FORMAT_META[format];
  if (format === "csv") return new Blob([buildCsv(expenses)], { type: mimeType });
  if (format === "json") return new Blob([buildJson(expenses)], { type: mimeType });
  return buildPdf(expenses);
}
