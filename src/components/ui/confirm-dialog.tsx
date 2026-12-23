"use client";

import { Dialog } from "@base-ui/react/dialog";
import { Button } from "@/components/ui/button";

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = "Delete",
  cancelLabel = "Cancel",
  busy = false,
  busyLabel = "Deleting…",
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  busy?: boolean;
  busyLabel?: string;
  onConfirm: () => void | Promise<void>;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-[70] bg-black/35 transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Popup
          role="alertdialog"
          className="fixed top-1/2 left-1/2 z-[80] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-line bg-white p-5 shadow-[0_24px_60px_-20px_rgba(2,8,23,0.45)] outline-none transition duration-150 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 sm:p-6"
        >
          <Dialog.Title className="text-[17px] font-semibold tracking-[-0.01em] text-ink">
            {title}
          </Dialog.Title>
          <Dialog.Description className="mt-2 text-[13px] leading-relaxed text-subtle">
            {description}
          </Dialog.Description>
          <div className="mt-5 flex flex-col-reverse justify-end gap-2 sm:flex-row">
            <Button
              type="button"
              variant="outline"
              disabled={busy}
              onClick={() => onOpenChange(false)}
              className="h-9 border-line bg-white px-4 text-[12.5px] font-semibold text-ink hover:bg-muted"
            >
              {cancelLabel}
            </Button>
            <Button
              type="button"
              disabled={busy}
              onClick={() => void onConfirm()}
              className="h-9 bg-[#C53030] px-4 text-[12.5px] font-semibold text-white hover:bg-[#9B2626]"
            >
              {busy ? busyLabel : confirmLabel}
            </Button>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
