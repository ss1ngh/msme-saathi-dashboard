import { formatDistanceToNowStrict } from "date-fns";
import type { MetricUnit } from "@/types/dashboard";

const IST = "Asia/Kolkata";

const intlNumber = new Intl.NumberFormat("en-IN");

export function formatNumber(value: number): string {
  if (!Number.isFinite(value)) return "0";
  return intlNumber.format(Math.round(value));
}

export function formatPercent(value: number, fractionDigits = 0): string {
  if (!Number.isFinite(value)) return `${(0).toFixed(fractionDigits)}%`;
  return `${value.toFixed(fractionDigits)}%`;
}

export function formatMetricValue(value: number, unit: MetricUnit): string {
  if (unit !== "percent") return formatNumber(value);
  return formatPercent(value, Number.isInteger(value) ? 0 : 1);
}

function istParts(value: string | Date): Record<string, string> {
  const date = typeof value === "string" ? new Date(value) : value;
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: IST,
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).formatToParts(date);
  return Object.fromEntries(parts.map((p) => [p.type, p.value]));
}

/** Consistent India Standard Time display, safe for SSR and hydration. */
export function formatDateTime(value: string | Date): string {
  const p = istParts(value);
  return `${p.day} ${p.month} ${p.year}, ${p.hour}:${p.minute} ${p.dayPeriod?.toLowerCase() ?? ""}`.trim();
}

export function formatDate(value: string | Date): string {
  const p = istParts(value);
  return `${p.day} ${p.month} ${p.year}`;
}

export function formatTime(value: string | Date): string {
  const p = istParts(value);
  return `${p.hour}:${p.minute} ${p.dayPeriod?.toLowerCase() ?? ""}`.trim();
}

/** YYYY-MM-DD in IST, suitable for <input type="date"> and API query params. */
export function toIsoDate(value: string | Date): string {
  const date = typeof value === "string" ? new Date(value) : value;
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: IST,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  return `${map.year}-${map.month}-${map.day}`;
}

export function formatRelative(value: string | Date): string {
  return formatDistanceToNowStrict(new Date(value), { addSuffix: true });
}

export function initials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function titleCaseStatus(status: string): string {
  return status
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}
