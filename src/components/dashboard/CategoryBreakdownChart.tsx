"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { categoryVar } from "@/lib/categories";
import { formatCurrency, formatCurrencyCompact } from "@/lib/format";
import type { Category } from "@/lib/types";
import { EmptyState } from "@/components/ui/EmptyState";
import { PieChart as PieIcon } from "lucide-react";

export interface CategoryTotal {
  category: Category;
  total: number;
}

function ChartTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ payload: CategoryTotal }>;
}) {
  if (!active || !payload || payload.length === 0) return null;
  const { category, total } = payload[0].payload;
  return (
    <div className="rounded-lg border border-black/10 bg-[var(--surface-1)] px-3 py-2 text-sm shadow-lg dark:border-white/10">
      <div className="flex items-center gap-1.5">
        <span
          className="inline-block h-0.5 w-3 rounded-full"
          style={{ backgroundColor: categoryVar(category) }}
        />
        <span className="text-[var(--text-secondary)]">{category}</span>
      </div>
      <div className="mt-0.5 font-semibold text-[var(--text-primary)]">
        {formatCurrency(total)}
      </div>
    </div>
  );
}

export function CategoryBreakdownChart({ data }: { data: CategoryTotal[] }) {
  if (data.length === 0) {
    return (
      <EmptyState
        icon={<PieIcon className="h-6 w-6" />}
        title="No spending yet"
        description="Category breakdown will appear once you add expenses."
      />
    );
  }

  const sorted = [...data].sort((a, b) => b.total - a.total);
  const height = Math.max(sorted.length * 44, 140);

  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart
        data={sorted}
        layout="vertical"
        margin={{ top: 4, right: 48, bottom: 4, left: 4 }}
        barCategoryGap={10}
      >
        <CartesianGrid
          horizontal={false}
          stroke="var(--gridline)"
          strokeWidth={1}
        />
        <XAxis type="number" hide />
        <YAxis
          type="category"
          dataKey="category"
          width={104}
          tickLine={false}
          axisLine={false}
          tick={{ fill: "var(--text-secondary)", fontSize: 13 }}
        />
        <Tooltip cursor={{ fill: "var(--text-primary)", fillOpacity: 0.04 }} content={<ChartTooltip />} />
        <Bar dataKey="total" radius={[0, 4, 4, 0]} maxBarSize={24} isAnimationActive={false}>
          {sorted.map((entry) => (
            <Cell key={entry.category} fill={categoryVar(entry.category)} />
          ))}
          <LabelList
            dataKey="total"
            position="right"
            formatter={(value: string | number | boolean | null | undefined) =>
              formatCurrencyCompact(Number(value ?? 0))
            }
            style={{ fill: "var(--text-primary)", fontSize: 12, fontWeight: 600 }}
          />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
