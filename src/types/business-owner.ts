import type { DateRangeKey } from "@/types/common";
import type { BusinessOwnerQuery } from "@/types/dashboard";

export type BusinessOwner = {
  id: string;
  name: string;
  businessName: string;
  phone: string;
  email: string;
  location: string;
  industry: string;
  partnerId: string;
  createdAt: string;
  lastInteractionAt: string | null;
};

export type BusinessOwnerSummary = BusinessOwner & {
  conversationCount: number;
  latestStatus: import("@/types/common").ConversationStatus | null;
};

export type BusinessOwnerSearchResult = {
  dataSource: import("@/types/common").DataSourceKind;
  generatedAt: string;
  items: BusinessOwnerSummary[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  query: BusinessOwnerQuery;
};

export type DemoRangePreset = DateRangeKey;
