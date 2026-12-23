import Link from "next/link";
import { ArrowUpRight, CalendarDays, MessageSquare } from "lucide-react";
import { AgentTag } from "@/components/ui/agent-tag";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatDateTime, formatRelative } from "@/lib/format";
import type { Conversation } from "@/types/conversation";

export function ConversationCard({ conversation }: { conversation: Conversation }) {
  return (
    <Link
      href={`/history/${conversation.id}`}
      className="group block rounded-lg border border-line bg-white p-4 transition-colors duration-150 outline-none hover:border-[#C3D3EC] hover:bg-[#FBFCFE] focus-visible:ring-2 focus-visible:ring-ring/50"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <AgentTag agent={conversation.agent} />
        <StatusBadge status={conversation.status} />
      </div>

      <h3 className="mt-3 flex items-start justify-between gap-3 text-[13.5px] leading-snug font-semibold text-ink transition-colors duration-150 group-hover:text-brand-blue">
        <span>{conversation.title}</span>
        <ArrowUpRight
          aria-hidden
          className="mt-0.5 size-4 shrink-0 text-[#98A6B8] transition-colors duration-150 group-hover:text-brand-blue"
        />
      </h3>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12.5px] text-subtle">
        <span className="inline-flex items-center gap-1.5">
          <CalendarDays aria-hidden className="size-3.5" />
          <span className="tabular">{formatDateTime(conversation.startedAt)}</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <MessageSquare aria-hidden className="size-3.5" />
          <span className="tabular">{conversation.messageCount} messages</span>
        </span>
      </div>

      <p
        className="mt-2 text-[12px] text-subtle"
        title={formatDateTime(conversation.lastMessageAt)}
      >
        Last activity {formatRelative(conversation.lastMessageAt)}
      </p>
    </Link>
  );
}

export function ConversationList({ conversations }: { conversations: Conversation[] }) {
  return (
    <ul className="space-y-3">
      {conversations.map((conversation) => (
        <li key={conversation.id}>
          <ConversationCard conversation={conversation} />
        </li>
      ))}
    </ul>
  );
}
