import type {
  AgentModule,
  ConversationStatus,
} from "@/types/common";
import type {
  BusinessOwnerQuery,
  BusinessOwnerSortField,
} from "@/types/dashboard";

export const HISTORY_PAGE_SIZE = 8;

export type HistoryQueryState = {
  q: string;
  agent: "all" | AgentModule;
  status: "all" | ConversationStatus;
  from: string;
  to: string;
  page: number;
  pageSize: number;
  sortBy: BusinessOwnerSortField;
  sortDir: "asc" | "desc";
};

export function stateFromQuery(query: BusinessOwnerQuery): HistoryQueryState {
  return {
    q: query.q ?? "",
    agent: query.agent ?? "all",
    status: query.status ?? "all",
    from: query.from ?? "",
    to: query.to ?? "",
    page: query.page,
    pageSize: query.pageSize,
    sortBy: query.sortBy,
    sortDir: query.sortDir,
  };
}

export function toOwnerQuery(
  state: HistoryQueryState,
  debouncedQ: string,
): BusinessOwnerQuery {
  return {
    q: debouncedQ.trim() || undefined,
    agent: state.agent === "all" ? undefined : state.agent,
    status: state.status === "all" ? undefined : state.status,
    from: state.from || undefined,
    to: state.to || undefined,
    page: state.page,
    pageSize: state.pageSize,
    sortBy: state.sortBy,
    sortDir: state.sortDir,
  };
}

export function queryMatches(a: BusinessOwnerQuery, b: BusinessOwnerQuery): boolean {
  return (
    (a.q ?? "").trim() === (b.q ?? "").trim() &&
    (a.agent ?? "") === (b.agent ?? "") &&
    (a.status ?? "") === (b.status ?? "") &&
    (a.from ?? "") === (b.from ?? "") &&
    (a.to ?? "") === (b.to ?? "") &&
    a.page === b.page &&
    a.pageSize === b.pageSize &&
    a.sortBy === b.sortBy &&
    a.sortDir === b.sortDir
  );
}

export function toApiSearchParams(query: BusinessOwnerQuery): string {
  const params = new URLSearchParams();
  if (query.q?.trim()) params.set("q", query.q.trim());
  if (query.agent) params.set("agent", query.agent);
  if (query.status) params.set("status", query.status);
  if (query.from) params.set("from", query.from);
  if (query.to) params.set("to", query.to);
  params.set("page", String(query.page));
  params.set("pageSize", String(query.pageSize));
  params.set("sortBy", query.sortBy);
  params.set("sortDir", query.sortDir);
  return params.toString();
}

/** Clean, shareable URL that omits defaults. Server parses the same parameter names. */
export function toShareableHistoryUrl(
  pathname: string,
  query: BusinessOwnerQuery,
  ownerId: string | null,
): string {
  const params = new URLSearchParams();
  if (query.q?.trim()) params.set("q", query.q.trim());
  if (query.agent) params.set("agent", query.agent);
  if (query.status) params.set("status", query.status);
  if (query.from) params.set("from", query.from);
  if (query.to) params.set("to", query.to);
  if (query.page > 1) params.set("page", String(query.page));
  if (query.sortBy !== "lastInteractionAt") params.set("sortBy", query.sortBy);
  if (query.sortDir !== "desc") params.set("sortDir", query.sortDir);
  if (ownerId) params.set("owner", ownerId);
  const queryString = params.toString();
  return queryString ? `${pathname}?${queryString}` : pathname;
}

export function hasActiveFilters(state: HistoryQueryState): boolean {
  return Boolean(
    state.q.trim() || state.agent !== "all" || state.status !== "all" || state.from || state.to,
  );
}
