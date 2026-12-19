import type { BusinessOwnerSearchResult } from "@/types/business-owner";
import type { ConversationDetail, OwnerConversations } from "@/types/conversation";
import type { DataSourceKind } from "@/types/common";
import type {
  BusinessOwnerQuery,
  MetricKey,
  OverviewData,
  OverviewFilters,
} from "@/types/dashboard";
import type { MetricDetail } from "@/types/metric-detail";

export interface ProgrammeRepository {
  readonly dataSource: DataSourceKind;
  getOverview(filters: OverviewFilters): Promise<OverviewData>;
  getMetricDetail(
    metricKey: MetricKey,
    filters: OverviewFilters,
    page: number,
  ): Promise<MetricDetail>;
  searchBusinessOwners(query: BusinessOwnerQuery): Promise<BusinessOwnerSearchResult>;
  getOwnerWithConversations(ownerId: string): Promise<OwnerConversations | null>;
  getConversationDetail(conversationId: string): Promise<ConversationDetail | null>;
}
