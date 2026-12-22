import { describe, expect, it } from "vitest";
import {
  businessOwnerQuerySchema,
  parseBusinessOwnerParams,
  parseMetricDetailParams,
  parseOverviewParams,
} from "@/lib/api/schemas";
import { formatNumber, formatPercent, initials, toIsoDate } from "@/lib/format";
import { progressBarWidth } from "@/lib/programme";

describe("query validation", () => {
  it("applies defaults for an empty history query", () => {
    const result = parseBusinessOwnerParams(new URLSearchParams());
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toMatchObject({
        page: 1,
        pageSize: 8,
        sortBy: "lastInteractionAt",
        sortDir: "desc",
      });
      expect(result.data.q).toBeUndefined();
      expect(result.data.agent).toBeUndefined();
    }
  });

  it("parses valid overview filters and rejects unknown ranges", () => {
    expect(parseOverviewParams(new URLSearchParams("range=30d&partner=partner-b"))).toEqual({
      success: true,
      data: { range: "30d", partnerId: "partner-b" },
    });
    expect(parseOverviewParams(new URLSearchParams(""))).toEqual({
      success: true,
      data: { range: "all", partnerId: null },
    });
    expect(parseOverviewParams(new URLSearchParams("range=365d")).success).toBe(false);
  });

  it("parses metric detail filters and pagination, defaulting page to 1", () => {
    expect(parseMetricDetailParams(new URLSearchParams("range=7d&page=3&sort=asc"))).toEqual({
      success: true,
      data: { filters: { range: "7d", partnerId: null }, page: 3, sort: "asc" },
    });
    expect(parseMetricDetailParams(new URLSearchParams(""))).toEqual({
      success: true,
      data: { filters: { range: "all", partnerId: null }, page: 1, sort: "desc" },
    });
    expect(
      parseMetricDetailParams(new URLSearchParams("range=6m&partner=partner-a")).success,
    ).toBe(true);
    expect(
      parseMetricDetailParams(new URLSearchParams("range=1y")).success,
    ).toBe(true);
    expect(parseMetricDetailParams(new URLSearchParams("page=0")).success).toBe(false);
    expect(parseMetricDetailParams(new URLSearchParams("range=365d")).success).toBe(false);
  });

  it("rejects invalid page sizes, dates, agents and reversed date ranges", () => {
    const tooLarge = businessOwnerQuerySchema.safeParse({ pageSize: 500 });
    expect(tooLarge.success).toBe(false);
    const badDate = businessOwnerQuerySchema.safeParse({ from: "2026-02-31" });
    expect(badDate.success).toBe(false);
    const badAgent = businessOwnerQuerySchema.safeParse({ agent: "Unknown Agent" });
    expect(badAgent.success).toBe(false);
    const reversed = businessOwnerQuerySchema.safeParse({ from: "2026-12-10", to: "2026-12-01" });
    expect(reversed.success).toBe(false);
    const badSort = businessOwnerQuerySchema.safeParse({ sortBy: "phone; DROP TABLE" });
    expect(badSort.success).toBe(false);
  });

  it("accepts every supported agent, status and sort field", () => {
    const result = businessOwnerQuerySchema.safeParse({
      q: "  Priya  ",
      agent: "Institutional Referral",
      status: "referred",
      from: "2026-12-01",
      to: "2026-12-16",
      page: "2",
      pageSize: "8",
      sortBy: "latestStatus",
      sortDir: "asc",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.q).toBe("Priya");
      expect(result.data.page).toBe(2);
    }
  });
});

describe("formatting and progress helpers", () => {
  it("caps visual progress bars at 0–100 while leaving computed percentages uncapped", () => {
    expect(progressBarWidth(102.4)).toBe(100);
    expect(progressBarWidth(-4)).toBe(0);
    expect(progressBarWidth(42.8)).toBe(42.8);
  });

  it("formats Indian numbers, percentages and initials", () => {
    expect(formatNumber(123456)).toBe("1,23,456");
    expect(formatPercent(67.8)).toBe("68%");
    expect(initials("Rajesh Kumar")).toBe("RK");
    expect(initials("Lakshmi Nair")).toBe("LN");
  });

  it("converts timestamps to IST calendar dates for API date filters", () => {
    expect(toIsoDate("2026-12-16T18:29:00.000Z")).toBe("2026-12-16");
    expect(toIsoDate("2026-12-16T18:31:00.000Z")).toBe("2026-12-17");
  });
});
