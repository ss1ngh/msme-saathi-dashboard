import type { ProgrammeActivity } from "@/types/activity";
import type { BusinessOwner } from "@/types/business-owner";
import type { DataSourceKind } from "@/types/common";
import type { MetricKey, OverviewFilters } from "@/types/dashboard";

export const METRIC_DETAIL_PAGE_SIZE = 10;

export type MetricDetailOwner = BusinessOwner & {
  partnerName: string;
  /** The event or step that qualified this owner for the metric. */
  reference: string;
  referenceAt: string | null;
};

export type MetricDetailActivity = ProgrammeActivity & {
  ownerPhone: string;
  ownerEmail: string;
  ownerLocation: string;
  ownerIndustry: string;
  partnerName: string;
  /** Optional deep link to the exact chat message that triggered this record. */
  targetHref?: string;
};

type MetricDetailBase = {
  dataSource: DataSourceKind;
  generatedAt: string;
  filters: OverviewFilters;
  metricKey: MetricKey;
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

export type MetricDetail =
  | (MetricDetailBase & { kind: "owners"; items: MetricDetailOwner[] })
  | (MetricDetailBase & { kind: "activities"; items: MetricDetailActivity[] });
