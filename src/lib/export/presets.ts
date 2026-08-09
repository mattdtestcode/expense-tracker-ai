import { startOfMonth, startOfYear, subDays, format } from "date-fns";

export interface DateRangePreset {
  id: string;
  label: string;
  range: () => { dateFrom: string; dateTo: string };
}

function toIso(date: Date): string {
  return format(date, "yyyy-MM-dd");
}

const today = () => toIso(new Date());

export const DATE_RANGE_PRESETS: DateRangePreset[] = [
  {
    id: "all-time",
    label: "All time",
    range: () => ({ dateFrom: "", dateTo: "" }),
  },
  {
    id: "this-month",
    label: "This month",
    range: () => ({ dateFrom: toIso(startOfMonth(new Date())), dateTo: today() }),
  },
  {
    id: "last-30-days",
    label: "Last 30 days",
    range: () => ({ dateFrom: toIso(subDays(new Date(), 29)), dateTo: today() }),
  },
  {
    id: "this-year",
    label: "This year",
    range: () => ({ dateFrom: toIso(startOfYear(new Date())), dateTo: today() }),
  },
];
