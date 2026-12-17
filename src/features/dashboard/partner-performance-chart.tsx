"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { BarChart3 } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { formatNumber } from "@/lib/format";
import type { PartnerPerformance } from "@/types/dashboard";

export function PartnerPerformanceChart({ data }: { data: PartnerPerformance[] }) {
  const total = data.reduce((sum, partner) => sum + partner.onboardedCount, 0);
  const summary = data
    .map((partner) => `${partner.name} (${partner.channel}): ${formatNumber(partner.onboardedCount)}`)
    .join("; ");

  return (
    <section
      aria-labelledby="partner-performance-heading"
      className="card-surface flex flex-col rounded-xl p-5 sm:p-6 lg:col-span-5"
    >
      <div className="flex items-center justify-between gap-3">
        <h2
          id="partner-performance-heading"
          className="text-[15px] font-semibold tracking-[-0.005em] text-navy"
        >
          Partner performance
        </h2>
        <span className="tabular inline-flex h-6 shrink-0 items-center rounded-md bg-muted px-2 text-[11px] font-medium text-subtle">
          {formatNumber(total)} onboarded
        </span>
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
            className="mt-4 h-[300px] w-full"
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data}
                margin={{ top: 22, right: 4, left: -14, bottom: 0 }}
                barCategoryGap="28%"
              >
                <CartesianGrid vertical={false} stroke="#E9EEF5" />
                <XAxis
                  dataKey="name"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={10}
                  interval="preserveStartEnd"
                  tick={{ fill: "#5F6F86", fontSize: 11.5 }}
                />
                <YAxis
                  allowDecimals={false}
                  tickLine={false}
                  axisLine={false}
                  width={46}
                  tick={{ fill: "#5F6F86", fontSize: 10.5 }}
                  tickFormatter={(value) => formatNumber(Number(value))}
                />
                <Tooltip
                  cursor={{ fill: "rgba(37, 99, 235, 0.05)" }}
                  contentStyle={{
                    borderRadius: 8,
                    border: "1px solid #E2E8F0",
                    boxShadow: "0 10px 24px -16px rgba(11, 31, 70, 0.3)",
                    padding: "9px 11px",
                    fontSize: 12,
                    background: "#FFFFFF",
                  }}
                  labelStyle={{ color: "#172B4D", fontWeight: 600, marginBottom: 2 }}
                  itemStyle={{ color: "#173A70", padding: 0 }}
                  formatter={(value) => [formatNumber(Number(value)), "Consenting MSMEs"]}
                  labelFormatter={(label) => {
                    const partner = data.find((entry) => entry.name === String(label));
                    return partner ? `${partner.name} · ${partner.channel}` : String(label);
                  }}
                />
                <Bar
                  dataKey="onboardedCount"
                  name="Consenting MSMEs"
                  fill="#173A70"
                  activeBar={{ fill: "#2563EB" }}
                  radius={[4, 4, 0, 0]}
                  maxBarSize={44}
                  animationDuration={500}
                >
                  <LabelList
                    dataKey="onboardedCount"
                    position="top"
                    offset={6}
                    fill="#173A70"
                    fontSize={11.5}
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
