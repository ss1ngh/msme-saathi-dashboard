import { Info } from "lucide-react";
import { ChatMessage } from "@/features/history/chat-message";
import type { Message } from "@/types/conversation";

export function ChatTranscript({
  messages,
  ownerName,
}: {
  messages: Message[];
  ownerName: string;
}) {
  return (
    <div>
      <div
        role="log"
        aria-label="Conversation transcript"
        tabIndex={0}
        className="scrollbar-slim max-h-[min(70vh,780px)] overflow-y-auto rounded-xl border border-line bg-[#F6F8FC] p-4 outline-none focus-visible:ring-2 focus-visible:ring-ring/50 sm:p-6"
      >
        {messages.length === 0 ? (
          <div className="flex min-h-[220px] flex-col items-center justify-center px-4 text-center">
            <p className="text-[13.5px] font-semibold text-ink">No messages recorded</p>
            <p className="mt-1 max-w-sm text-[12.5px] leading-relaxed text-subtle">
              This conversation exists, but its transcript has no stored messages.
            </p>
          </div>
        ) : (
          <ol className="space-y-6">
            {messages.map((message) => (
              <ChatMessage key={message.id} message={message} ownerName={ownerName} />
            ))}
          </ol>
        )}
      </div>

      <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-line bg-[#F8FAFC] px-4 py-3">
        <Info
          aria-hidden
          className="mt-0.5 size-4 shrink-0 text-navy-700"
          strokeWidth={1.9}
        />
        <p className="text-[12px] leading-relaxed text-subtle">
          This is a historical conversation. Messages are displayed for reference only.
        </p>
      </div>
    </div>
  );
}
