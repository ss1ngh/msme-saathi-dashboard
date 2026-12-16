"use client";

import { useQuery } from "@tanstack/react-query";
import { Mail, MapPin, MessagesSquare, Phone, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet";
import { ConversationList } from "@/features/history/conversation-card";
import { errorMessage, fetchJson } from "@/lib/api/client";
import type { BusinessOwnerSummary } from "@/types/business-owner";
import type { DataSourceKind } from "@/types/common";
import type { OwnerConversations } from "@/types/conversation";

type OwnerConversationsResponse = OwnerConversations & {
  dataSource: DataSourceKind;
  generatedAt: string;
};

function SheetSkeleton() {
  return (
    <div className="space-y-3" aria-label="Loading conversations" role="status">
      {Array.from({ length: 2 }).map((_, index) => (
        <div key={index} className="rounded-xl border border-line bg-white p-4">
          <div className="flex items-center justify-between">
            <Skeleton className="h-6 w-36 rounded-md bg-[#E9EEF5]" />
            <Skeleton className="h-6 w-20 rounded-full bg-[#E9EEF5]" />
          </div>
          <Skeleton className="mt-4 h-4 w-3/4 bg-[#E9EEF5]" />
          <Skeleton className="mt-3 h-3 w-1/2 bg-[#EDF1F6]" />
          <Skeleton className="mt-2 h-3 w-1/3 bg-[#EDF1F6]" />
        </div>
      ))}
      <span className="sr-only">Loading conversations…</span>
    </div>
  );
}

export function OwnerConversationsSheet({
  ownerId,
  seedOwner,
  onClose,
}: {
  ownerId: string | null;
  seedOwner?: BusinessOwnerSummary | null;
  onClose: () => void;
}) {
  const query = useQuery<OwnerConversationsResponse>({
    queryKey: ["owner-conversations", ownerId],
    queryFn: () =>
      fetchJson<OwnerConversationsResponse>(
        `/api/business-owners/${encodeURIComponent(ownerId as string)}`,
      ),
    enabled: Boolean(ownerId),
  });

  const owner = query.data?.owner ?? seedOwner ?? null;
  const conversations = query.data?.conversations ?? [];

  return (
    <Sheet
      open={Boolean(ownerId)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <SheetContent
        side="right"
        showCloseButton={false}
        className="w-full gap-0 border-l border-line bg-white p-0 data-[side=right]:w-full data-[side=right]:sm:max-w-[500px]"
      >
        <div className="shrink-0 border-b border-line bg-[#F7F9FC] px-5 pt-5 pb-5 sm:px-6">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11.5px] font-medium text-subtle">Business owner</p>
              <SheetTitle className="mt-1 font-display text-[25px] leading-tight font-medium tracking-[-0.015em] text-navy">
                {owner
                  ? owner.name
                  : query.isPending && ownerId
                    ? "Loading owner…"
                    : "Owner unavailable"}
              </SheetTitle>
              <SheetDescription className="mt-1 text-[12.5px] text-subtle">
                {owner
                  ? `${owner.businessName} · ${owner.industry}`
                  : "Review this owner's conversations."}
              </SheetDescription>
            </div>
            <SheetClose
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Close conversations"
                  className="-mt-1 -mr-1 shrink-0 text-subtle hover:bg-white hover:text-ink"
                />
              }
            >
              <X aria-hidden className="size-[18px]" />
            </SheetClose>
          </div>

          {owner ? (
            <div className="mt-4 space-y-1.5 text-[12px]">
              <p className="flex items-center gap-2 text-subtle">
                <Phone aria-hidden className="size-3.5 shrink-0" />
                <span className="tabular text-ink">{owner.phone}</span>
              </p>
              <p className="flex min-w-0 items-center gap-2 text-subtle">
                <Mail aria-hidden className="size-3.5 shrink-0" />
                <span className="truncate text-ink" title={owner.email}>
                  {owner.email}
                </span>
              </p>
              <p className="flex items-center gap-2 text-subtle">
                <MapPin aria-hidden className="size-3.5 shrink-0" />
                <span className="text-ink">{owner.location}</span>
              </p>
            </div>
          ) : null}
        </div>

        <div className="scrollbar-slim flex-1 overflow-y-auto px-5 py-5 sm:px-6">
          {query.isPending && ownerId ? (
            <SheetSkeleton />
          ) : query.isError ? (
            <ErrorState
              title="Conversations could not be loaded"
              description={errorMessage(query.error)}
              action={
                <button
                  type="button"
                  onClick={() => void query.refetch()}
                  className="inline-flex h-9 items-center rounded-lg border border-line bg-white px-3.5 text-[12.5px] font-medium text-ink transition-colors outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/50"
                >
                  Try again
                </button>
              }
            />
          ) : (
            <>
              <div className="mb-3 flex items-center justify-between gap-3">
                <h3 className="text-[13px] font-semibold text-ink">Conversations</h3>
                <span className="tabular inline-flex h-6 min-w-6 items-center justify-center rounded-full border border-line bg-muted/70 px-2 text-[11px] font-medium text-subtle">
                  {conversations.length}
                </span>
              </div>
              {conversations.length === 0 ? (
                <EmptyState
                  icon={MessagesSquare}
                  title="No conversations yet"
                  description="This business owner has not started a conversation with MSME Saathi so far."
                />
              ) : (
                <>
                  <ConversationList conversations={conversations} />
                  <p className="mt-5 text-[11.5px] leading-relaxed text-subtle">
                    Newest first. Select a conversation to open its read-only transcript.
                  </p>
                </>
              )}
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
