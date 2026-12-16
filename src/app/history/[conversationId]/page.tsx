import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  Clock3,
  MapPin,
  MessageSquare,
  Phone,
} from "lucide-react";
import { AgentTag } from "@/components/ui/agent-tag";
import { ErrorState } from "@/components/ui/error-state";
import { StatusBadge } from "@/components/ui/status-badge";
import { ChatTranscript } from "@/features/history/chat-transcript";
import { idParamSchema } from "@/lib/api/schemas";
import { getRepository } from "@/lib/db/config";
import { publicDataErrorMessage } from "@/lib/db/errors";
import { formatDateTime, initials } from "@/lib/format";
import type { ConversationDetail } from "@/types/conversation";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Conversation Transcript",
};

export default async function ConversationPage({
  params,
}: PageProps<"/history/[conversationId]">) {
  const { conversationId } = await params;
  const parsedId = idParamSchema.safeParse(conversationId);
  if (!parsedId.success) notFound();

  let detail: ConversationDetail | null = null;
  let loadError: string | null = null;
  try {
    const repository = await getRepository();
    detail = await repository.getConversationDetail(parsedId.data);
  } catch (error) {
    loadError = publicDataErrorMessage(error);
  }

  if (loadError) {
    return (
      <div className="space-y-6">
        <Link
          href="/history"
          className="inline-flex items-center gap-1.5 rounded-sm text-[12.5px] font-medium text-subtle transition-colors outline-none hover:text-ink focus-visible:ring-2 focus-visible:ring-ring/50"
        >
          <ArrowLeft aria-hidden className="size-3.5" />
          Back to conversations
        </Link>
        <ErrorState
          title="Conversation unavailable"
          description={`${loadError} No demo data has been substituted.`}
          action={
            <Link
              href={`/history/${encodeURIComponent(parsedId.data)}`}
              className="inline-flex h-9 items-center rounded-lg bg-navy px-3.5 text-[12.5px] font-medium text-white transition-colors outline-none hover:bg-navy-700 focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-offset-2"
            >
              Reload page
            </Link>
          }
        />
      </div>
    );
  }

  if (!detail) notFound();

  const { conversation, owner, messages, dataSource } = detail;
  const backHref = `/history?owner=${encodeURIComponent(owner.id)}`;

  return (
    <div className="space-y-5">
      <div>
        <Link
          href={backHref}
          className="inline-flex items-center gap-1.5 rounded-sm text-[12.5px] font-medium text-subtle transition-colors outline-none hover:text-ink focus-visible:ring-2 focus-visible:ring-ring/50"
        >
          <ArrowLeft aria-hidden className="size-3.5" />
          Back to conversations
        </Link>
      </div>

      <section
        aria-labelledby="conversation-heading"
        className="card-surface rounded-xl p-5 sm:p-6"
      >
        <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between xl:gap-8">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <AgentTag agent={conversation.agent} />
              <StatusBadge status={conversation.status} />
              {dataSource === "demo" ? (
                <span className="inline-flex h-6 items-center rounded-full border border-[#F1DDB7] bg-[#FFF9EE] px-2.5 text-[11px] font-medium text-[#835A16]">
                  Illustrative transcript
                </span>
              ) : null}
            </div>

            <h1
              id="conversation-heading"
              className="mt-3 max-w-2xl font-display text-[28px] leading-[1.15] font-medium tracking-[-0.02em] text-navy sm:text-[32px]"
            >
              {conversation.title}
            </h1>

            <div className="mt-3.5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12px] text-subtle">
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays aria-hidden className="size-3.5 shrink-0" />
                Conversation date:{" "}
                <span className="tabular font-medium text-ink">
                  {formatDateTime(conversation.startedAt)} IST
                </span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MessageSquare aria-hidden className="size-3.5 shrink-0" />
                <span className="tabular font-medium text-ink">
                  {conversation.messageCount}
                </span>{" "}
                messages
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock3 aria-hidden className="size-3.5 shrink-0" />
                Last activity:{" "}
                <span className="tabular font-medium text-ink">
                  {formatDateTime(conversation.lastMessageAt)} IST
                </span>
              </span>
            </div>
          </div>

          <div className="flex shrink-0 items-start gap-3 rounded-xl border border-line bg-[#F8FAFC] p-4 xl:w-[318px]">
            <span
              aria-hidden
              className="grid size-10 shrink-0 place-items-center rounded-full border border-[#DCE5F0] bg-[#EEF3FA] text-[11.5px] font-semibold text-navy-700"
            >
              {initials(owner.name)}
            </span>
            <div className="min-w-0">
              <p className="text-[10.5px] font-medium text-subtle">Business owner</p>
              <p className="mt-1 text-[14px] leading-snug font-semibold text-ink">
                {owner.name}
              </p>
              <p className="mt-0.5 text-[12.5px] leading-snug font-medium text-navy-700">
                {owner.businessName}
              </p>
              <p className="mt-2 flex items-start gap-1.5 text-[11.5px] leading-snug text-subtle">
                <MapPin aria-hidden className="mt-0.5 size-3.5 shrink-0" />
                {owner.location}
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-[11.5px] text-subtle">
                <Phone aria-hidden className="size-3.5 shrink-0" />
                <span className="tabular">{owner.phone}</span>
              </p>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="transcript-heading" className="space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2
              id="transcript-heading"
              className="text-[15px] font-semibold tracking-[-0.005em] text-ink"
            >
              Conversation transcript
            </h2>
            <p className="mt-1 text-[12.5px] leading-relaxed text-subtle">
              Read-only view, shown in recorded order without edits.
            </p>
          </div>
          <span className="tabular inline-flex h-6 shrink-0 items-center rounded-full border border-line bg-white px-2.5 text-[11px] font-medium text-subtle">
            {messages.length} {messages.length === 1 ? "message" : "messages"}
          </span>
        </div>

        <ChatTranscript messages={messages} ownerName={owner.name} />
      </section>
    </div>
  );
}
