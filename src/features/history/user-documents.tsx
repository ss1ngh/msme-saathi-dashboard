"use client";

import { useState } from "react";
import { Eye, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet";
import { formatDateTime } from "@/lib/format";
import type { ConversationDocument } from "@/types/conversation";

const DOCUMENT_LABELS: Record<string, string> = {
  kyc: "KYC Document (Aadhaar / PAN)",
  udyam: "Udyam Certificate",
  bank: "Bank Statement",
  itr: "Income Tax Return",
  gstc: "GST Registration Certificate",
  cashflow: "Cash-flow Statement",
  pending: "Unclassified Document",
  other: "Other Document",
};

export function documentTypeLabel(type: string): string {
  const key = type.trim().toLowerCase();
  if (DOCUMENT_LABELS[key]) return DOCUMENT_LABELS[key];
  if (!key) return "Not collected";
  return key
    .split(/[_\s-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

const FIELD_LABELS: Record<string, string> = {
  industry: "Industry",
  enterprise_type: "Enterprise type",
  organisation_type: "Organisation type",
  business_type: "Business type",
  document_type: "Document type",
  bank_name: "Bank",
  branch: "Branch",
  ifsc: "IFSC code",
  account_type: "Account type",
  trade_name: "Trade name",
  legal_name: "Legal name",
  registration_date: "Registration date",
};

function fieldLabel(documentType: string, key: string): string {
  const type = documentType.toLowerCase();
  if (key === "name") {
    if (type === "bank") return "Account holder name";
    if (type === "gstc") return "Business / legal name";
    if (type === "udyam") return "Enterprise / owner name";
    return "Name";
  }
  if (key === "last4") {
    if (type === "bank") return "Account number";
    if (type === "udyam") return "Udyam registration number";
    if (type === "gstc") return "GSTIN";
    if (type === "itr") return "PAN / acknowledgement number";
    if (type === "kyc") return "Document number";
    return "ID number";
  }
  if (key === "period") {
    if (type === "bank") return "Duration";
    if (type === "itr") return "Assessment year";
    return "Period";
  }
  return FIELD_LABELS[key] ?? key.replace(/_/g, " ");
}

function fieldValue(key: string, value: string): string {
  if (!value) return "Not collected";
  if (key === "last4") {
    return /^XXXX-/i.test(value) ? value : `XXXX-${value}`;
  }
  return value;
}

function MaskedFields({
  fields,
  documentType,
}: {
  fields: Record<string, string>;
  documentType: string;
}) {
  const entries = Object.entries(fields);
  if (entries.length === 0) {
    return <p className="text-[12.5px] text-subtle">Not collected</p>;
  }
  return (
    <dl className="space-y-1">
      {entries.map(([key, value]) => (
        <div key={key} className="flex gap-1.5">
          <dt className="text-subtle">{fieldLabel(documentType, key)}:</dt>
          <dd className="font-medium text-ink">{fieldValue(key, value)}</dd>
        </div>
      ))}
    </dl>
  );
}

export function UserDocuments({
  documents,
  dataDeleted,
}: {
  documents: ConversationDocument[];
  dataDeleted: boolean;
}) {
  const [selected, setSelected] = useState<ConversationDocument | null>(null);

  return (
    <>
      <section aria-labelledby="documents-heading" className="card-surface overflow-hidden rounded-2xl">
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4 sm:px-6">
          <h2 id="documents-heading" className="text-[15px] font-semibold tracking-[-0.005em] text-navy">
            Documents
          </h2>
          <span className="tabular inline-flex h-6 shrink-0 items-center rounded-md bg-muted px-2 text-[11px] font-medium text-subtle">
            {documents.length} {documents.length === 1 ? "document" : "documents"}
          </span>
        </div>

        {documents.length === 0 ? (
          <p className="px-5 py-5 text-[12.5px] text-subtle sm:px-6">
            {dataDeleted ? "Data deleted." : "No documents uploaded."}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line bg-[#f8fafc] text-[11.5px] text-subtle">
                <tr>
                  <th scope="col" className="h-10 px-5 font-medium sm:px-6">Document</th>
                  <th scope="col" className="h-10 px-3 font-medium">Status</th>
                  <th scope="col" className="h-10 px-3 font-medium">Uploaded</th>
                  <th scope="col" className="h-10 px-3 font-medium">Masked fields</th>
                  <th scope="col" className="h-10 px-3 pr-5 font-medium sm:pr-6">
                    <span className="sr-only">View</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {documents.map((document) => (
                  <tr key={document.id} className="border-b border-line/70 align-top last:border-0">
                    <td className="px-5 py-3.5 font-medium text-ink sm:px-6">
                      {documentTypeLabel(document.type)}
                    </td>
                    <td className="px-3 py-3.5 text-subtle">{document.status}</td>
                    <td className="tabular px-3 py-3.5 text-[12px] whitespace-nowrap text-subtle">
                      {formatDateTime(document.createdAt)} IST
                    </td>
                    <td className="px-3 py-3.5 text-[12px] text-ink">
                      <MaskedFields fields={document.maskedFields} documentType={document.type} />
                    </td>
                    <td className="px-3 py-3.5 pr-5 text-right whitespace-nowrap sm:pr-6">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setSelected(document)}
                        aria-label={`View masked ${documentTypeLabel(document.type)}`}
                        className="h-8 gap-1.5 border-line bg-white px-2.5 text-[11.5px] font-medium text-ink hover:bg-muted"
                      >
                        <Eye aria-hidden className="size-3.5" />
                        View
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <Sheet
        open={selected !== null}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      >
        {selected ? (
          <SheetContent
            side="right"
            showCloseButton={false}
            className="w-full gap-0 border-l border-line bg-white p-0 data-[side=right]:w-full data-[side=right]:sm:max-w-[460px]"
          >
            <div className="shrink-0 border-b border-line bg-[#F7F9FC] px-5 pt-5 pb-5 sm:px-6">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[11.5px] font-medium text-subtle">Document</p>
                  <SheetTitle className="mt-1 text-[20px] leading-tight font-semibold tracking-[-0.02em] text-navy">
                    {documentTypeLabel(selected.type)}
                  </SheetTitle>
                  <SheetDescription className="mt-1.5 text-[12.5px] leading-relaxed text-subtle">
                    Masked view only. The original uploaded file is never sent to the dashboard.
                  </SheetDescription>
                </div>
                <SheetClose
                  render={
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label="Close document preview"
                      className="-mt-1 -mr-1 shrink-0 text-subtle hover:bg-white hover:text-ink"
                    />
                  }
                >
                  <X aria-hidden className="size-[18px]" />
                </SheetClose>
              </div>
            </div>

            <div className="scrollbar-slim flex-1 overflow-y-auto px-5 py-5 sm:px-6">
              <div className="rounded-xl border border-line bg-[#F8FAFC] p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[12.5px] font-semibold text-ink">
                    {documentTypeLabel(selected.type)}
                  </p>
                  <span className="inline-flex h-6 items-center rounded-full border border-[#C5E5D4] bg-[#F4FBF7] px-2.5 text-[10.5px] font-medium text-[#0F7A50]">
                    Masked
                  </span>
                </div>

                <dl className="mt-4 space-y-2 border-t border-line pt-4 text-[12.5px]">
                  <div className="flex justify-between gap-4">
                    <dt className="text-subtle">Status</dt>
                    <dd className="font-medium text-ink">{selected.status}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-subtle">Uploaded</dt>
                    <dd className="tabular font-medium text-ink">
                      {formatDateTime(selected.createdAt)} IST
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-subtle">File kept on server</dt>
                    <dd className="font-medium text-ink">{selected.fileStored ? "Yes" : "Expired"}</dd>
                  </div>
                </dl>

                <div className="mt-4 border-t border-line pt-4">
                  <p className="text-[11px] font-semibold tracking-wide text-subtle uppercase">
                    Masked fields
                  </p>
                  <div className="mt-2 text-[12.5px]">
                    <MaskedFields fields={selected.maskedFields} documentType={selected.type} />
                  </div>
                </div>
              </div>

              <p className="mt-4 text-[11.5px] leading-relaxed text-subtle">
                Sensitive values are masked by the API before reaching this dashboard. A full
                unmasked document preview is not available here.
              </p>
            </div>
          </SheetContent>
        ) : null}
      </Sheet>
    </>
  );
}
