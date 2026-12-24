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
    sort?: "asc" | "desc",
  ): Promise<MetricDetail>;
  searchBusinessOwners(query: BusinessOwnerQuery): Promise<BusinessOwnerSearchResult>;
  getOwnerWithConversations(ownerId: string): Promise<OwnerConversations | null>;
  getConversationDetail(
    conversationId: string,
    options?: { markOpened?: boolean },
  ): Promise<ConversationDetail | null>;
  resolveEscalation?(caseId: string): Promise<boolean>;
  deleteEscalation?(caseId: string): Promise<boolean>;
  sendCaseMessage?(caseId: string, text: string, counsellor?: string): Promise<{ id: string; sender: string; text: string; createdAt: string } | null>;
  closeCaseChat?(caseId: string): Promise<boolean>;
}
