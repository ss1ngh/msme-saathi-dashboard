import { z } from "zod";
import { AGENT_MODULES, CONVERSATION_STATUSES } from "@/types/common";
import type { DateRangeKey } from "@/types/common";
import type { BusinessOwnerQuery, OverviewFilters } from "@/types/dashboard";
import { DATE_RANGE_VALUES as RANGE_VALUES } from "@/lib/programme";

const emptyToUndefined = (value: unknown) =>
  value === null || (typeof value === "string" && value.trim() === "")
    ? undefined
    : value;

export function toSearchParams(
  resolved: Record<string, string | string[] | undefined>,
): URLSearchParams {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(resolved)) {
    const first = Array.isArray(value) ? value[0] : value;
    if (typeof first === "string") params.set(key, first);
  }
  return params;
}

/** Query string for the overview filters, omitting defaults. */
export function overviewQueryString(filters: OverviewFilters): string {
  const params = new URLSearchParams();
  if (filters.range !== "all") params.set("range", filters.range);
  if (filters.partnerId) params.set("partner", filters.partnerId);
  return params.toString();
}

const optionalText = (max: number) =>
  z.preprocess(emptyToUndefined, z.string().trim().max(max).optional());

function isValidIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

const optionalIsoDate = z.preprocess(
  emptyToUndefined,
  z
    .string()
    .refine(isValidIsoDate, "Use a valid date in YYYY-MM-DD format")
    .optional(),
);

export const dateRangeSchema = z.enum(RANGE_VALUES);

export const overviewQuerySchema = z.object({
  range: z.preprocess(emptyToUndefined, dateRangeSchema.default("all")),
  partner: z.preprocess(emptyToUndefined, z.string().trim().max(100).optional()),
});

export const metricDetailQuerySchema = overviewQuerySchema.extend({
  page: z.coerce.number().int().min(1).max(10_000).default(1),
  sort: z.preprocess(emptyToUndefined, z.enum(["asc", "desc"]).default("desc")),
});

export const businessOwnerQuerySchema = z
  .object({
    q: optionalText(120),
    agent: z.preprocess(emptyToUndefined, z.enum(AGENT_MODULES).optional()),
    status: z.preprocess(emptyToUndefined, z.enum(CONVERSATION_STATUSES).optional()),
    from: optionalIsoDate,
    to: optionalIsoDate,
    page: z.coerce.number().int().min(1).max(10_000).default(1),
    pageSize: z.coerce.number().int().min(1).max(50).default(8),
    sortBy: z
      .enum([
        "name",
        "businessName",
        "location",
        "conversationCount",
        "lastInteractionAt",
        "latestStatus",
      ])
      .default("lastInteractionAt"),
    sortDir: z.enum(["asc", "desc"]).default("desc"),
  })
  .refine((value) => !value.from || !value.to || value.from <= value.to, {
    message: "The start date must be on or before the end date",
    path: ["from"],
  });

export const idParamSchema = z
  .string()
  .trim()
  .min(1, "An id is required")
  .max(128, "The id is too long")
  .regex(/^[A-Za-z0-9._:-]+$/, "The id contains unsupported characters");

export function parseOverviewParams(params: URLSearchParams):
  | { success: true; data: OverviewFilters }
  | { success: false; errors: Record<string, string[]> } {
  const parsed = overviewQuerySchema.safeParse({
    range: params.get("range") ?? undefined,
    partner: params.get("partner") ?? undefined,
  });
  if (!parsed.success) {
    return { success: false, errors: parsed.error.flatten().fieldErrors };
  }
  return {
    success: true,
    data: {
      range: parsed.data.range as DateRangeKey,
      partnerId: parsed.data.partner ?? null,
    },
  };
}

export function parseMetricDetailParams(params: URLSearchParams):
  | { success: true; data: { filters: OverviewFilters; page: number; sort: "asc" | "desc" } }
  | { success: false; errors: Record<string, string[]> } {
  const parsed = metricDetailQuerySchema.safeParse({
    range: params.get("range") ?? undefined,
    partner: params.get("partner") ?? undefined,
    page: params.get("page") ?? undefined,
    sort: params.get("sort") ?? undefined,
  });
  if (!parsed.success) {
    return { success: false, errors: parsed.error.flatten().fieldErrors };
  }
  return {
    success: true,
    data: {
      filters: {
        range: parsed.data.range as DateRangeKey,
        partnerId: parsed.data.partner ?? null,
      },
      page: parsed.data.page,
      sort: parsed.data.sort as "asc" | "desc",
    },
  };
}

export function parseBusinessOwnerParams(params: URLSearchParams):
  | { success: true; data: BusinessOwnerQuery }
  | { success: false; errors: Record<string, string[]> } {
  const parsed = businessOwnerQuerySchema.safeParse({
    q: params.get("q") ?? undefined,
    agent: params.get("agent") ?? undefined,
    status: params.get("status") ?? undefined,
    from: params.get("from") ?? undefined,
    to: params.get("to") ?? undefined,
    page: params.get("page") ?? undefined,
    pageSize: params.get("pageSize") ?? undefined,
    sortBy: params.get("sortBy") ?? undefined,
    sortDir: params.get("sortDir") ?? undefined,
  });
  if (!parsed.success) {
    return { success: false, errors: parsed.error.flatten().fieldErrors };
  }
  return { success: true, data: parsed.data };
}
