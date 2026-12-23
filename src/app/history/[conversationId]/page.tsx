import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, MapPin, Phone } from "lucide-react";
import { AgentTag } from "@/components/ui/agent-tag";
import { ErrorState } from "@/components/ui/error-state";
import { LinkButton } from "@/components/ui/action";
import { StatusBadge } from "@/components/ui/status-badge";
import { AutoRefresh } from "@/components/auto-refresh";
import { ChatTranscript } from "@/features/history/chat-transcript";
import { UserDocuments } from "@/features/history/user-documents";
import { CounsellorReply } from "@/features/history/counsellor-reply";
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
      <div className="space-y-6 pt-3 sm:pt-4 lg:pt-6">
        <Link
          href="/history"
          className="inline-flex items-center gap-1.5 rounded-sm text-[13px] font-medium text-subtle transition-colors outline-none hover:text-ink focus-visible:ring-2 focus-visible:ring-ring/50"
        >
          <ArrowLeft aria-hidden className="size-3.5" />
          Back to conversations
        </Link>
        <ErrorState
          title="Conversation unavailable"
          description={loadError}
          action={
            <LinkButton href={`/history/${encodeURIComponent(parsedId.data)}`}>
              Reload page
            </LinkButton>
          }
        />
      </div>
    );
  }

  if (!detail) notFound();

  const { conversation, owner, messages } = detail;
  const backHref = `/history?owner=${encodeURIComponent(owner.id)}`;

  return (
    <div className="space-y-5 pt-3 sm:pt-4 lg:pt-6">
      <AutoRefresh />
      <div>
        <Link
          href={backHref}
          className="inline-flex items-center gap-1.5 rounded-sm text-[13px] font-medium text-subtle transition-colors outline-none hover:text-ink focus-visible:ring-2 focus-visible:ring-ring/50"
        >
          <ArrowLeft aria-hidden className="size-3.5" />
          Back to conversations
        </Link>
      </div>

      <section
        aria-labelledby="conversation-heading"
        className="card-surface rounded-2xl p-5 sm:p-6"
      >
        <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between xl:gap-8">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <AgentTag agent={conversation.agent} />
              <StatusBadge status={conversation.status} />
            </div>

            <h1
              id="conversation-heading"
              className="mt-3 max-w-2xl text-balance text-[23px] leading-[1.22] font-semibold tracking-[-0.022em] text-navy sm:text-[26px]"
            >
              {conversation.title}
            </h1>

            <p className="mt-3 flex flex-wrap items-center gap-1.5 text-[13px] text-subtle">
              <CalendarDays aria-hidden className="size-3.5 shrink-0" />
              Conversation date:{" "}
              <span className="tabular font-medium text-ink">
                {formatDateTime(conversation.startedAt)} IST
              </span>
            </p>
          </div>

          <div className="flex shrink-0 items-start gap-3 rounded-lg border border-line bg-[#F8FAFC] p-4 xl:w-[318px]">
            <span
              aria-hidden
              className="grid size-10 shrink-0 place-items-center rounded-full bg-[#EAF1FF] text-[12.5px] font-semibold text-navy-700"
            >
              {initials(owner.name)}
            </span>
            <div className="min-w-0">
              <p className="text-[12px] font-medium text-subtle">Business owner</p>
              <p className="mt-1 text-[14px] leading-snug font-semibold text-ink">
                {owner.name}
              </p>
              <p className="mt-0.5 text-[13px] leading-snug font-medium text-navy-700">
                {owner.businessName}
              </p>
              <p className="mt-2 flex items-start gap-1.5 text-[12.5px] leading-snug text-subtle">
                <MapPin aria-hidden className="mt-0.5 size-3.5 shrink-0" />
                {owner.location}
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-[12.5px] text-subtle">
                <Phone aria-hidden className="size-3.5 shrink-0" />
                <span className="tabular">{owner.phone}</span>
              </p>
            </div>
          </div>
        </div>
      </section>

      {detail.supportCase ? (
        <CounsellorReply supportCase={detail.supportCase} ownerName={owner.name} />
      ) : null}

      <section aria-labelledby="transcript-heading" className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h2
            id="transcript-heading"
            className="text-[15px] font-semibold tracking-[-0.005em] text-navy"
          >
            Conversation transcript
          </h2>
          <span className="tabular inline-flex h-6 shrink-0 items-center rounded-md bg-muted px-2 text-[12px] font-medium text-subtle">
            {messages.length} {messages.length === 1 ? "message" : "messages"}
          </span>
        </div>

        <ChatTranscript messages={messages} ownerName={owner.name} />
      </section>

      {detail.documents !== undefined ? (
        <UserDocuments documents={detail.documents} />
      ) : null}
    </div>
  );
}
