import { BrandMark } from "@/components/layout/brand-mark";
import { SourceList } from "@/features/history/source-citation";
import { formatDateTime, initials } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Message } from "@/types/conversation";

export function ChatMessage({
  message,
  ownerName,
}: {
  message: Message;
  ownerName: string;
}) {
  const isUser = message.sender === "user";
  const sources = message.sources?.filter(
    (source) => source.title?.trim() && source.url?.trim(),
  );

  return (
    <li
      className={cn("flex items-start gap-3", isUser && "flex-row-reverse")}
      data-sender={message.sender}
    >
      {isUser ? (
        <span
          aria-hidden
          className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full bg-navy text-[10.5px] font-semibold text-white"
        >
          {initials(ownerName)}
        </span>
      ) : (
        <BrandMark className="mt-0.5 size-8" />
      )}

      <div
        className={cn(
          "flex min-w-0 max-w-[88%] flex-col sm:max-w-[80%]",
          isUser ? "items-end" : "items-start",
        )}
      >
        <div className="mb-1.5 flex items-baseline gap-2 text-[11px] leading-none">
          <span className="font-semibold text-ink">
            {isUser ? ownerName : "MSME Saathi"}
          </span>
          <span className="text-subtle">{isUser ? "Business owner" : "AI assistant"}</span>
        </div>

        <div
          className={cn(
            "max-w-full rounded-2xl border px-4 py-3 text-[13px] leading-[1.68] break-words whitespace-pre-wrap",
            isUser
              ? "rounded-tr-md border-[#C9DBFF] bg-[#EAF1FF] text-ink"
              : "rounded-tl-md border-line bg-white text-ink shadow-[0_1px_2px_rgba(11,31,70,0.04)]",
          )}
        >
          <p className="whitespace-pre-wrap">{message.content}</p>
          {!isUser && sources && sources.length > 0 ? (
            <SourceList sources={sources} />
          ) : null}
        </div>

        <time
          dateTime={message.timestamp}
          className="tabular mt-1.5 text-[10.5px] text-subtle"
        >
          {formatDateTime(message.timestamp)} IST
        </time>
      </div>
    </li>
  );
}
