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

export function PartnerPerformanceChart({
  data,
  rangeLabel,
}: {
  data: PartnerPerformance[];
  rangeLabel: string;
}) {
  const total = data.reduce((sum, partner) => sum + partner.onboardedCount, 0);
  const summary = data
    .map((partner) => `${partner.name} (${partner.channel}): ${formatNumber(partner.onboardedCount)}`)
    .join("; ");

  return (
    <section
      aria-labelledby="partner-performance-heading"
      className="card-surface flex flex-col rounded-xl p-5 sm:p-6 lg:col-span-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2
            id="partner-performance-heading"
            className="text-[15px] font-semibold tracking-[-0.005em] text-ink"
          >
            Partner performance
          </h2>
          <p className="mt-1 text-[12.5px] leading-relaxed text-subtle">
            Consenting MSMEs onboarded by partner channel, {rangeLabel.toLowerCase()}.
          </p>
        </div>
        <span className="inline-flex h-6 shrink-0 items-center rounded-full border border-line bg-muted/70 px-2.5 text-[11px] font-medium text-subtle">
          <span className="tabular">{formatNumber(total)}</span>
          <span className="ml-1">onboarded</span>
        </span>
      </div>

      {data.length === 0 ? (
        <EmptyState
          icon={BarChart3}
          title="No partner data yet"
          description="Partner onboarding numbers will appear here once partners and metrics are available for the selected filters."
          className="mt-6 flex-1"
        />
      ) : (
        <>
          <div
            role="img"
            aria-label={`Bar chart of consenting MSMEs by partner. ${summary}.`}
            className="mt-4 h-[268px] w-full"
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data}
                margin={{ top: 24, right: 6, left: -12, bottom: 2 }}
                barCategoryGap="26%"
              >
                <CartesianGrid
                  vertical={false}
                  stroke="#E8EEF5"
                  strokeDasharray="3 3"
                />
                <XAxis
                  dataKey="name"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={10}
                  interval="preserveStartEnd"
                  tick={{ fill: "#65748B", fontSize: 11.5 }}
                />
                <YAxis
                  allowDecimals={false}
                  tickLine={false}
                  axisLine={false}
                  width={46}
                  tick={{ fill: "#8795A8", fontSize: 11 }}
                  tickFormatter={(value) => formatNumber(Number(value))}
                />
                <Tooltip
                  cursor={{ fill: "rgba(37, 99, 235, 0.055)" }}
                  contentStyle={{
                    borderRadius: 10,
                    border: "1px solid #E5EAF1",
                    boxShadow: "0 12px 28px -14px rgba(11, 31, 70, 0.28)",
                    padding: "10px 12px",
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
                  radius={[6, 6, 0, 0]}
                  maxBarSize={48}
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

          <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-line pt-3 text-[11.5px] text-subtle">
            <span>Hover, focus or tap a bar for channel details.</span>
            <span className="tabular">
              {data.length} {data.length === 1 ? "partner" : "partners"} in view
            </span>
          </div>
        </>
      )}
    </section>
  );
}
