import type { RowInput } from "jspdf-autotable";
import type { Expense } from "@/lib/types";
import { formatCurrency, formatDate, formatMonthLabel, monthKeyOf } from "@/lib/format";
import type { ExportFileFormat, ExportTemplate } from "./types";

export interface ExportSection {
  key: string;
  label: string;
  rows: Expense[];
  subtotal: number;
  percentOfTotal: number;
}

const FORMAT_EXTENSION: Record<ExportFileFormat, string> = { csv: "csv", json: "json", pdf: "pdf" };
const FORMAT_MIME: Record<ExportFileFormat, string> = {
  csv: "text/csv;charset=utf-8;",
  json: "application/json;charset=utf-8;",
  pdf: "application/pdf",
};

function sortedByDateDesc(rows: Expense[]): Expense[] {
  return [...rows].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

export function buildFlatRows(expenses: Expense[], template: ExportTemplate): Expense[] {
  const filtered = template.filter ? expenses.filter(template.filter) : expenses;
  return sortedByDateDesc(filtered);
}

export function buildSections(expenses: Expense[], template: ExportTemplate): ExportSection[] | null {
  if (template.groupBy === "none") return null;

  const filtered = template.filter ? expenses.filter(template.filter) : expenses;
  const total = filtered.reduce((sum, e) => sum + e.amount, 0);

  const groups = new Map<string, Expense[]>();
  for (const e of filtered) {
    const key = template.groupBy === "category" ? e.category : monthKeyOf(e.date);
    const bucket = groups.get(key);
    if (bucket) bucket.push(e);
    else groups.set(key, [e]);
  }

  const keys = Array.from(groups.keys());
  keys.sort((a, b) => (template.groupBy === "month" ? (a < b ? 1 : a > b ? -1 : 0) : a.localeCompare(b)));

  const sections: ExportSection[] = keys.map((key) => {
    const rows = groups.get(key)!;
    const subtotal = rows.reduce((sum, e) => sum + e.amount, 0);
    return {
      key,
      label: template.groupBy === "month" ? formatMonthLabel(key) : key,
      rows: sortedByDateDesc(rows),
      subtotal,
      percentOfTotal: total > 0 ? (subtotal / total) * 100 : 0,
    };
  });

  return template.id === "category-analysis" ? sections.sort((a, b) => b.subtotal - a.subtotal) : sections;
}

function escapeCsvField(field: string): string {
  if (/[",\n]/.test(field)) return `"${field.replace(/"/g, '""')}"`;
  return field;
}

export function buildCsv(expenses: Expense[], template: ExportTemplate): string {
  const lines: string[][] = [["Date", "Category", "Amount", "Description"]];
  const sections = buildSections(expenses, template);

  if (!sections) {
    for (const e of buildFlatRows(expenses, template)) {
      lines.push([e.date, e.category, e.amount.toFixed(2), e.description]);
    }
  } else {
    for (const section of sections) {
      lines.push([`— ${section.label} —`, "", "", ""]);
      for (const e of section.rows) {
        lines.push([e.date, e.category, e.amount.toFixed(2), e.description]);
      }
      lines.push(["Subtotal", "", section.subtotal.toFixed(2), `${section.percentOfTotal.toFixed(1)}% of total`]);
      lines.push(["", "", "", ""]);
    }
  }

  return lines.map((row) => row.map(escapeCsvField).join(",")).join("\r\n");
}

function toPlainExpense(e: Expense) {
  return { date: e.date, category: e.category, amount: e.amount, description: e.description };
}

export function buildJson(expenses: Expense[], template: ExportTemplate): string {
  const sections = buildSections(expenses, template);
  const payload = sections
    ? {
        template: template.id,
        exportedAt: new Date().toISOString(),
        sections: sections.map((s) => ({
          label: s.label,
          subtotal: Number(s.subtotal.toFixed(2)),
          percentOfTotal: Number(s.percentOfTotal.toFixed(1)),
          expenses: s.rows.map(toPlainExpense),
        })),
      }
    : {
        template: template.id,
        exportedAt: new Date().toISOString(),
        expenses: buildFlatRows(expenses, template).map(toPlainExpense),
      };
  return JSON.stringify(payload, null, 2);
}

export async function buildPdf(expenses: Expense[], template: ExportTemplate): Promise<Blob> {
  const [{ jsPDF }, autoTableModule] = await Promise.all([import("jspdf"), import("jspdf-autotable")]);
  const autoTable = autoTableModule.default;

  const sections = buildSections(expenses, template);
  const flat = sections ? null : buildFlatRows(expenses, template);
  const allRows = sections ? sections.flatMap((s) => s.rows) : flat!;
  const total = allRows.reduce((sum, e) => sum + e.amount, 0);

  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const generatedOn = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" }).format(new Date());

  doc.setFontSize(16);
  doc.setFont("helvetica", "bold");
  doc.text(template.reportTitle, 40, 46);
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(110);
  doc.text(`Generated ${generatedOn}`, 40, 64);
  doc.text(`${allRows.length} record${allRows.length === 1 ? "" : "s"} · ${formatCurrency(total)} total`, 40, 78);
  doc.setTextColor(20);

  const body: RowInput[] = [];
  if (sections) {
    for (const section of sections) {
      body.push([
        {
          content: `${section.label}   ·   ${formatCurrency(section.subtotal)}   (${section.percentOfTotal.toFixed(1)}%)`,
          colSpan: 4,
          styles: { fontStyle: "bold", fillColor: [230, 233, 240], textColor: 20 },
        },
      ]);
      for (const e of section.rows) {
        body.push([formatDate(e.date), e.category, formatCurrency(e.amount), e.description]);
      }
    }
  } else {
    for (const e of flat!) {
      body.push([formatDate(e.date), e.category, formatCurrency(e.amount), e.description]);
    }
  }

  autoTable(doc, {
    startY: 96,
    head: [["Date", "Category", "Amount", "Description"]],
    body,
    styles: { fontSize: 9, cellPadding: 6 },
    headStyles: { fillColor: [37, 99, 235], textColor: 255, fontStyle: "bold" },
    columnStyles: { 2: { halign: "right" } },
    margin: { left: 40, right: 40 },
  });

  return doc.output("blob");
}

export async function buildExportBlob(
  expenses: Expense[],
  template: ExportTemplate,
  format: ExportFileFormat
): Promise<Blob> {
  if (format === "csv") return new Blob([buildCsv(expenses, template)], { type: FORMAT_MIME.csv });
  if (format === "json") return new Blob([buildJson(expenses, template)], { type: FORMAT_MIME.json });
  return buildPdf(expenses, template);
}

export function sanitizeFilename(name: string): string {
  const trimmed = name.trim().replace(/[\\/:*?"<>|]+/g, "-");
  return trimmed.length > 0 ? trimmed.slice(0, 80) : "export";
}

export function triggerDownload(blob: Blob, filenameBase: string, format: ExportFileFormat): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${sanitizeFilename(filenameBase)}.${FORMAT_EXTENSION[format]}`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
