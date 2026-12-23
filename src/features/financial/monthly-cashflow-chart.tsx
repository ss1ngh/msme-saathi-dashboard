"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatPaiseString } from "@/lib/money";
import type { MonthlyPoint } from "@/types/financial";

type ChartRow = {
  label: string;
  credits: number | null;
  debits: number | null;
  creditsPaise: string | null;
  debitsPaise: string | null;
};

function monthLabel(month: string): string {
  const [year, m] = month.split("-").map(Number);
  if (!year || !m) return month;
  return new Intl.DateTimeFormat("en-IN", {
    month: "short",
    year: "2-digit",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, m - 1, 1)));
}

function paiseToChartValue(paise: string | null): number | null {
  if (paise == null || paise === "") return null;
  try {
    return Number(BigInt(paise)) / 100;
  } catch {
    return null;
  }
}

function compactIndian(value: number): string {
  if (Math.abs(value) >= 1_00_00_000) return `₹${(value / 1_00_00_000).toFixed(1)} Cr`;
  if (Math.abs(value) >= 1_00_000) return `₹${(value / 1_00_000).toFixed(1)} L`;
  if (Math.abs(value) >= 1_000) return `₹${Math.round(value / 1_000)}k`;
  return `₹${Math.round(value)}`;
}

function ChartTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ payload?: ChartRow }>;
}) {
  const row = active ? payload?.[0]?.payload : undefined;
  if (!row) return null;
  return (
    <div className="rounded-lg border border-line bg-white px-3 py-2 text-[11.5px] shadow-[0_12px_32px_-12px_rgba(11,31,70,0.25)]">
      <p className="font-semibold text-ink">{row.label}</p>
      <p className="mt-1 text-subtle">
        Credits: <span className="tabular font-medium text-ink">{formatPaiseString(row.creditsPaise)}</span>
      </p>
      <p className="text-subtle">
        Debits: <span className="tabular font-medium text-ink">{formatPaiseString(row.debitsPaise)}</span>
      </p>
    </div>
  );
}

export function MonthlyCashflowChart({ points }: { points: MonthlyPoint[] }) {
  const rows: ChartRow[] = points.map((point) => ({
    label: monthLabel(point.month),
    credits: paiseToChartValue(point.creditsPaise),
    debits: paiseToChartValue(point.debitsPaise),
    creditsPaise: point.creditsPaise,
    debitsPaise: point.debitsPaise,
  }));
  const hasAnyValue = rows.some((row) => row.credits !== null || row.debits !== null);

  if (rows.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-[#D4DEEA] bg-white/60 px-4 py-8 text-center text-[12.5px] text-subtle">
        No verified monthly bank data yet. Upload and verify at least 6 bank statement
        months to see the credits and debits chart.
      </p>
    );
  }

  return (
    <div>
      {hasAnyValue ? (
        <div className="h-[240px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={rows} margin={{ top: 8, right: 8, left: 4, bottom: 0 }} barGap={2}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E6ECF5" />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: "#64748b" }}
                axisLine={{ stroke: "#E2E8F0" }}
                tickLine={false}
              />
              <YAxis
                tickFormatter={(value: number) => compactIndian(value)}
                tick={{ fontSize: 11, fill: "#64748b" }}
                axisLine={false}
                tickLine={false}
                width={64}
              />
              <Tooltip content={<ChartTooltip />} cursor={{ fill: "rgba(37, 99, 235, 0.05)" }} />
              <Legend
                wrapperStyle={{ fontSize: 11.5, paddingTop: 8 }}
                formatter={(value: string) => (value === "credits" ? "Credits" : "Debits")}
              />
              <Bar dataKey="credits" name="credits" fill="#2563eb" radius={[4, 4, 0, 0]} maxBarSize={28} />
              <Bar dataKey="debits" name="debits" fill="#93b4e8" radius={[4, 4, 0, 0]} maxBarSize={28} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <p className="rounded-xl border border-dashed border-[#D4DEEA] bg-white/60 px-4 py-6 text-center text-[12.5px] text-subtle">
          Verified months exist, but credits/debits figures are missing. Confirm them in
          the counsellor review form below.
        </p>
      )}
    </div>
  );
}
