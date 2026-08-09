import { FileStack, Receipt, CalendarRange, PieChart } from "lucide-react";
import type { ExportTemplate } from "./types";

export const EXPORT_TEMPLATES: ExportTemplate[] = [
  {
    id: "full-export",
    name: "Full Export",
    description: "Every expense, sorted by date.",
    icon: FileStack,
    groupBy: "none",
    reportTitle: "Full Expense Export",
  },
  {
    id: "tax-report",
    name: "Tax Report",
    description: "All expenses grouped by category with subtotals, ready for filing.",
    icon: Receipt,
    groupBy: "category",
    reportTitle: "Tax Report",
  },
  {
    id: "monthly-summary",
    name: "Monthly Summary",
    description: "Spending grouped by month, most recent first.",
    icon: CalendarRange,
    groupBy: "month",
    reportTitle: "Monthly Summary",
  },
  {
    id: "category-analysis",
    name: "Category Analysis",
    description: "Spending grouped by category, ranked by total with share of spend.",
    icon: PieChart,
    groupBy: "category",
    reportTitle: "Category Analysis",
  },
];

export function getTemplate(id: string): ExportTemplate {
  return EXPORT_TEMPLATES.find((t) => t.id === id) ?? EXPORT_TEMPLATES[0];
}
