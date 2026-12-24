"use client";

import { useState, type FormEvent } from "react";
import { Send, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { mergeCaseMessages } from "@/features/history/conversation-utils";
import { formatDateTime } from "@/lib/format";
import type { ConversationCaseMessage, ConversationSupportCase } from "@/types/conversation";

export function CounsellorReply({
  supportCase,
  ownerName,
  onRefresh,
}: {
  supportCase: ConversationSupportCase;
  ownerName: string;
  onRefresh?: () => void;
}) {
  const [sentMessages, setSentMessages] = useState<ConversationCaseMessage[]>([]);
  const [localClosed, setLocalClosed] = useState(false);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [closing, setClosing] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messages = mergeCaseMessages(supportCase.messages, sentMessages);
  const status = localClosed ? "closed" : supportCase.status;
  const closedBy = localClosed
    ? (supportCase.closedBy ?? "counsellor")
    : (supportCase.closedBy ?? null);
  const closed = status === "resolved" || status === "closed";

  async function closeChat() {
    if (closing || closed) return;
    setClosing(true);
    setError(null);
    try {
      const response = await fetch(`/api/cases/${encodeURIComponent(supportCase.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "close_chat" }),
      });
      const payload = (await response.json().catch(() => null)) as
        | { error?: { message?: string } }
        | null;
      if (!response.ok) {
        throw new Error(payload?.error?.message ?? "Could not close the chat. Try again.");
      }
      setLocalClosed(true);
      setConfirmOpen(false);
      onRefresh?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not close the chat. Try again.");
    } finally {
      setClosing(false);
    }
  }

  async function sendReply(event?: FormEvent) {
    event?.preventDefault();
    const reply = text.trim();
    if (!reply || sending || closed) return;
    setSending(true);
    setError(null);
    try {
      const response = await fetch(`/api/cases/${encodeURIComponent(supportCase.id)}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: reply }),
      });
      const payload = (await response.json().catch(() => null)) as
        | { message?: ConversationCaseMessage; error?: { message?: string } }
        | null;
      if (!response.ok || !payload?.message) {
        throw new Error(payload?.error?.message ?? "Could not send the reply. Try again.");
      }
      setSentMessages((current) => [...current, payload.message!]);
      setText("");
      onRefresh?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send the reply. Try again.");
    } finally {
      setSending(false);
    }
  }

  return (
    <section aria-labelledby="counsellor-reply-heading" className="card-surface rounded-2xl p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 id="counsellor-reply-heading" className="text-[15px] font-semibold tracking-[-0.005em] text-navy">
            Counsellor reply
          </h2>
          <p className="mt-1 text-[13px] text-subtle">
            Case <span className="font-medium text-ink">{supportCase.id}</span> · {status.replace("_", " ")}
            {supportCase.counsellor ? ` · ${supportCase.counsellor}` : ""}
            {supportCase.slaDue ? ` · SLA ${formatDateTime(supportCase.slaDue)} IST` : ""}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span
            className={`inline-flex h-6 items-center rounded-full border px-2.5 text-[12px] font-medium ${
              closed
                ? "border-[#DDE4ED] bg-[#F3F5F8] text-[#56657A]"
                : "border-[#C5E5D4] bg-[#F4FBF7] text-[#0F7A50]"
            }`}
          >
            {closed ? "Closed" : "Live chat"}
          </span>
          {!closed ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={closing}
              onClick={() => setConfirmOpen(true)}
              className="h-8 gap-1.5 rounded-lg px-2.5 text-[12.5px]"
            >
              <X aria-hidden className="size-3.5" />
              {closing ? "Closing…" : "Close chat"}
            </Button>
          ) : null}
        </div>
      </div>

      <p className="mt-3 rounded-lg border border-line bg-[#F8FAFC] px-3.5 py-2.5 text-[13px] text-ink">
        <span className="font-medium text-subtle">Owner&apos;s request: </span>
        {supportCase.question || "Requested to talk to a counsellor"}
      </p>

      <div className="scrollbar-slim mt-4 max-h-[260px] space-y-2 overflow-y-auto rounded-xl border border-line bg-[#F6F8FC] p-3">
        {messages.length === 0 && status !== "closed" ? (
          <p className="py-3 text-center text-[13px] text-subtle">No messages yet. Send the first reply below.</p>
        ) : (
          messages.map((message) => {
            const counsellor = message.sender === "counsellor";
            return (
              <div
                key={message.id}
                className={`max-w-[85%] rounded-xl px-3 py-2 text-[13px] leading-relaxed ${
                  counsellor ? "ml-auto bg-navy text-white" : "border border-line bg-white text-ink"
                }`}
              >
                <p className="text-[12px] font-medium opacity-75">
                  {counsellor ? "Counsellor" : ownerName} · {formatDateTime(message.createdAt)} IST
                </p>
                <p className="mt-0.5 whitespace-pre-wrap">{message.text}</p>
              </div>
            );
          })
        )}
        {status === "closed" ? (
          <p className="pt-2 text-center text-[12.5px] font-medium text-subtle">
            Chat Closed by {closedBy === "user" ? ownerName : "Counsellor"}
          </p>
        ) : null}
      </div>

      {status === "closed" ? (
        <p className="mt-4 text-[13px] text-subtle">This chat is closed for both the business owner and the counsellor.</p>
      ) : status === "resolved" ? (
        <p className="mt-4 text-[13px] text-subtle">This case is resolved. Reopen is not available from the read-only dashboard.</p>
      ) : (
        <form onSubmit={sendReply} className="mt-4 flex items-end gap-2">
          <label className="sr-only" htmlFor="counsellor-reply-input">
            Reply to {ownerName}
          </label>
          <textarea
            id="counsellor-reply-input"
            value={text}
            onChange={(event) => setText(event.target.value)}
            rows={2}
            maxLength={2000}
            placeholder="Write a reply to the business owner…"
            className="min-h-[44px] flex-1 resize-none rounded-xl border border-line bg-white px-3.5 py-2.5 text-[13px] text-ink outline-none placeholder:text-subtle focus-visible:ring-2 focus-visible:ring-ring/50"
          />
          <Button
            type="submit"
            disabled={sending || !text.trim()}
            className="h-11 shrink-0 gap-1.5 rounded-xl px-4 text-[13px]"
          >
            <Send aria-hidden className="size-3.5" />
            {sending ? "Sending…" : "Send reply"}
          </Button>
        </form>
      )}
      {error ? <p className="mt-2 text-[13px] text-red-600">{error}</p> : null}
      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Close this chat?"
        description="This closes the counsellor chat for both the business owner and you. The closed chat stays visible on the dashboard."
        confirmLabel={closing ? "Closing…" : "Close chat"}
        cancelLabel="Cancel"
        busy={closing}
        busyLabel="Closing…"
        onConfirm={closeChat}
      />
    </section>
  );
}
