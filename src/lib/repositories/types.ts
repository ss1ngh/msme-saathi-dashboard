import type { BusinessOwnerSearchResult } from "@/types/business-owner";
import type {
  ConversationDetail,
  OwnerConversations,
} from "@/types/conversation";
import type {
  OverviewData,
  OverviewFilters,
  Partner,
} from "@/types/dashboard";
import type { DataSourceKind } from "@/types/common";

export interface ProgrammeRepository {
  readonly dataSource: DataSourceKind;
  getPartners(): Promise<Partner[]>;
  getOverview(filters: OverviewFilters): Promise<OverviewData>;
  searchBusinessOwners(query: import("@/types/dashboard").BusinessOwnerQuery): Promise<BusinessOwnerSearchResult>;
  getOwnerWithConversations(ownerId: string): Promise<OwnerConversations | null>;
  getConversationDetail(conversationId: string): Promise<ConversationDetail | null>;
}
