"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

export function EscalationActions({
  caseId,
  resolved,
}: {
  caseId: string;
  resolved: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState<"resolve" | "delete" | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  async function run(kind: "resolve" | "delete"): Promise<boolean> {
    setBusy(kind);
    try {
      const response = await fetch(`/api/escalations/${encodeURIComponent(caseId)}`, {
        method: kind === "resolve" ? "PATCH" : "DELETE",
        headers:
          kind === "resolve" ? { "Content-Type": "application/json" } : undefined,
        body: kind === "resolve" ? JSON.stringify({ action: "resolve" }) : undefined,
      });
      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as
          | { error?: { message?: string } }
          | null;
        window.alert(payload?.error?.message ?? "Could not update the escalation.");
        return false;
      }
      router.refresh();
      return true;
    } catch {
      window.alert("Could not reach the dashboard server.");
      return false;
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="flex items-center justify-end gap-1.5">
      {resolved ? (
        <span
          title="Resolved"
          aria-label="Resolved"
          className="inline-flex size-8 items-center justify-center rounded-lg border border-[#C5E5D4] bg-[#F4FBF7] text-[#0F7A50]"
        >
          <Check aria-hidden className="size-4" />
        </span>
      ) : (
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label="Mark escalation resolved"
          title="Mark resolved"
          disabled={busy !== null}
          onClick={() => void run("resolve")}
          className="size-8 border-line bg-white text-ink hover:border-[#C5E5D4] hover:bg-[#F4FBF7] hover:text-[#0F7A50]"
        >
          <Check aria-hidden className="size-4" />
        </Button>
      )}
      <Button
        type="button"
        variant="outline"
        size="icon"
        aria-label="Delete escalation"
        title="Delete escalation"
        disabled={busy !== null}
        onClick={() => setConfirmOpen(true)}
        className="size-8 border-line bg-white text-subtle hover:border-[#F0CFCF] hover:bg-[#FEF6F6] hover:text-[#A83232]"
      >
        <Trash2 aria-hidden className="size-4" />
      </Button>
      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Delete escalation?"
        description="This will permanently remove this escalation and its records from the dashboard. This action cannot be undone."
        confirmLabel="Delete"
        cancelLabel="Cancel"
        busy={busy === "delete"}
        onConfirm={async () => {
          const ok = await run("delete");
          if (ok) setConfirmOpen(false);
        }}
      />
    </div>
  );
}
