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
import { BarChart3 } from "lucide-react";
import { CardRangeToggle } from "@/features/dashboard/card-range-toggle";
import { EmptyState } from "@/components/ui/empty-state";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { DateRangeKey } from "@/types/common";
import type { PartnerPerformance } from "@/types/dashboard";

export function PartnerPerformanceChart({
  data,
  range,
  onRangeChange,
  isLoading = false,
}: {
  data: PartnerPerformance[];
  range: DateRangeKey;
  onRangeChange: (range: DateRangeKey) => void;
  isLoading?: boolean;
}) {
  const total = data.reduce((sum, partner) => sum + partner.onboardedCount, 0);
  const summary = data
    .map((partner) => `${partner.name} (${partner.channel}): ${formatNumber(partner.onboardedCount)}`)
    .join("; ");

  return (
    <section
      aria-labelledby="partner-performance-heading"
      aria-busy={isLoading}
      className="card-surface flex flex-col rounded-2xl p-5 sm:p-6 lg:col-span-5 xl:col-span-6"
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2.5">
        <h2
          id="partner-performance-heading"
          className="text-[17px] font-bold tracking-[-0.02em] text-ink"
        >
          Partner performance
        </h2>
        <span className="tabular inline-flex h-7 shrink-0 items-center rounded-lg bg-[#F1F5F9] px-2.5 text-[13px] font-semibold text-[#2563EB]">
          {formatNumber(total)} onboarded
        </span>
        <CardRangeToggle
          value={range}
          onChange={onRangeChange}
          label="Partner performance time range"
        />
      </div>

      {data.length === 0 ? (
        <EmptyState
          icon={BarChart3}
          title="No partner data"
          description="No partner onboarding was recorded for these filters."
          className="mt-5 flex-1"
        />
      ) : (
        <>
          <div
            role="img"
            aria-label={`Bar chart of consenting MSMEs by partner. ${summary}.`}
            className={cn(
              "mt-4 h-[320px] w-full transition-opacity duration-150",
              isLoading && "opacity-50",
            )}
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data}
                margin={{ top: 28, right: 8, left: -8, bottom: 0 }}
                barCategoryGap="30%"
              >
                <CartesianGrid vertical={false} stroke="#E2E8F0" />
                <XAxis
                  dataKey="name"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={12}
                  interval={data.length > 6 ? "preserveStartEnd" : 0}
                  tick={{ fill: "#64748B", fontSize: 12 }}
                  tickFormatter={(value) => {
                    const label = String(value);
                    return label.length > 14 ? `${label.slice(0, 13)}…` : label;
                  }}
                />
                <YAxis
                  allowDecimals={false}
                  tickLine={false}
                  axisLine={false}
                  width={44}
                  tick={{ fill: "#64748B", fontSize: 11.5 }}
                  tickFormatter={(value) => formatNumber(Number(value))}
                />
                <Tooltip
                  cursor={{ fill: "rgba(37, 99, 235, 0.05)" }}
                  contentStyle={{
                    borderRadius: 12,
                    border: "1px solid #E2E8F0",
                    boxShadow: "0 16px 30px -20px rgba(0, 0, 0, 0.1)",
                    padding: "10px 12px",
                    fontSize: 13,
                    background: "#FFFFFF",
                  }}
                  labelStyle={{ color: "#020817", fontWeight: 600, marginBottom: 2 }}
                  itemStyle={{ color: "#2563EB", padding: 0 }}
                  formatter={(value) => [formatNumber(Number(value)), "Consenting MSMEs"]}
                  labelFormatter={(label) => {
                    const partner = data.find((entry) => entry.name === String(label));
                    return partner ? `${partner.name} · ${partner.channel}` : String(label);
                  }}
                />
                <Bar
                  dataKey="onboardedCount"
                  name="Consenting MSMEs"
                  fill="#2563EB"
                  activeBar={{ fill: "#1D4ED8" }}
                  radius={[7, 7, 7, 7]}
                  maxBarSize={38}
                  animationDuration={500}
                >
                  {data.map((partner, index) => (
                    <Cell
                      key={partner.id}
                      fill={index % 2 === 0 ? "#2563EB" : "#90C7FE"}
                    />
                  ))}
                  <LabelList
                    dataKey="onboardedCount"
                    position="top"
                    offset={7}
                    fill="#2563EB"
                    fontSize={12.5}
                    fontWeight={600}
                    formatter={(value) => formatNumber(Number(value))}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <ul className="sr-only">
            {data.map((partner) => (
              <li key={partner.id}>
                {partner.name}, {partner.channel}: {formatNumber(partner.onboardedCount)}{" "}
                consenting MSMEs onboarded
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
