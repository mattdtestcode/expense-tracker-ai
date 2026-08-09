"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatCurrency, formatCurrencyCompact, formatMonthLabel } from "@/lib/format";
import { EmptyState } from "@/components/ui/EmptyState";
import { TrendingUp } from "lucide-react";

export interface MonthTotal {
  monthKey: string;
  total: number;
}

function ChartTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ payload: MonthTotal }>;
}) {
  if (!active || !payload || payload.length === 0) return null;
  const { monthKey, total } = payload[0].payload;
  return (
    <div className="rounded-lg border border-black/10 bg-[var(--surface-1)] px-3 py-2 text-sm shadow-lg dark:border-white/10">
      <div className="text-[var(--text-secondary)]">{formatMonthLabel(monthKey)}</div>
      <div className="mt-0.5 font-semibold text-[var(--text-primary)]">
        {formatCurrency(total)}
      </div>
    </div>
  );
}

export function MonthlyTrendChart({ data }: { data: MonthTotal[] }) {
  if (data.length === 0) {
    return (
      <EmptyState
        icon={<TrendingUp className="h-6 w-6" />}
        title="No trend yet"
        description="Your monthly spending trend will appear once you have expenses across time."
      />
    );
  }

  return (
    <ResponsiveContainer width="100%" height={240}>
      <AreaChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
        <defs>
          <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--series-1)" stopOpacity={0.12} />
            <stop offset="100%" stopColor="var(--series-1)" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke="var(--gridline)" strokeWidth={1} />
        <XAxis
          dataKey="monthKey"
          tickFormatter={formatMonthLabel}
          tickLine={false}
          axisLine={false}
          tick={{ fill: "var(--text-secondary)", fontSize: 12 }}
        />
        <YAxis
          tickFormatter={(v: number) => formatCurrencyCompact(v)}
          tickLine={false}
          axisLine={false}
          width={56}
          tick={{ fill: "var(--text-muted)", fontSize: 12 }}
        />
        <Tooltip
          cursor={{ stroke: "var(--baseline)", strokeWidth: 1 }}
          content={<ChartTooltip />}
        />
        <Area
          type="monotone"
          dataKey="total"
          stroke="var(--series-1)"
          strokeWidth={2}
          fill="url(#trendFill)"
          dot={{ r: 4, fill: "var(--series-1)", stroke: "var(--surface-1)", strokeWidth: 2 }}
          activeDot={{ r: 5, fill: "var(--series-1)", stroke: "var(--surface-1)", strokeWidth: 2 }}
          isAnimationActive={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
