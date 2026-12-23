"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, CircleAlert, Loader2, Save } from "lucide-react";
import {
  formatPaise,
  formatPaiseString,
  parseRupeeToPaise,
  reconciliationDiff,
} from "@/lib/money";
import { cn } from "@/lib/utils";
import type { FinancialPeriod } from "@/types/financial";

const MONEY_FIELDS = [
  { key: "opening", label: "Opening balance", source: "opening_paise" },
  { key: "closing", label: "Closing balance", source: "closing_paise" },
  { key: "total_credits", label: "Total credits", source: "total_credits_paise" },
  { key: "total_debits", label: "Total debits", source: "total_debits_paise" },
  { key: "own_account_credits", label: "Own-account credits", source: "own_account_credits_paise" },
  { key: "loan_disbursals", label: "Loan disbursals credited", source: "loan_disbursals_paise" },
  { key: "reversals_refunds", label: "Reversals / refunds", source: "reversals_refunds_paise" },
  { key: "emi", label: "EMI debits", source: "emi_paise" },
] as const;

type MoneyKey = (typeof MONEY_FIELDS)[number]["key"];
type FormState = Record<MoneyKey, string> & {
  inward_bounces: string;
  presented_debits: string;
  emi_confirmed: boolean;
  review_note: string;
  counsellor: string;
};

function paiseToInput(value: string | null): string {
  if (value == null || value === "") return "";
  try {
    return formatPaise(BigInt(value));
  } catch {
    return "";
  }
}

function initialState(period: FinancialPeriod): FormState {
  const state = {
    inward_bounces: period.inward_bounces == null ? "" : String(period.inward_bounces),
    presented_debits: period.presented_debits == null ? "" : String(period.presented_debits),
    emi_confirmed: period.emi_confirmed === true,
    review_note: "",
    counsellor: "",
  } as FormState;
  for (const field of MONEY_FIELDS) state[field.key] = paiseToInput(period[field.source]);
  return state;
}

export function PeriodReviewForm({ period }: { period: FinancialPeriod }) {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(() => initialState(period));
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const invalidMoney = MONEY_FIELDS.filter(
    (field) => form[field.key].trim() !== "" && parseRupeeToPaise(form[field.key]) === null,
  );
  const invalidCounts = (
    [
      ["inward_bounces", form.inward_bounces],
      ["presented_debits", form.presented_debits],
    ] as const
  ).filter(([, value]) => value.trim() !== "" && !/^\d+$/.test(value.trim()));

  const diff = reconciliationDiff({
    opening: form.opening,
    credits: form.total_credits,
    debits: form.total_debits,
    closing: form.closing,
  });
  const allFourFilled = [form.opening, form.total_credits, form.total_debits, form.closing].every(
    (value) => value.trim() !== "",
  );
  const coreInvalid = [form.opening, form.total_credits, form.total_debits, form.closing].some(
    (value) => value.trim() !== "" && parseRupeeToPaise(value) === null,
  );

  function setField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((previous) => ({ ...previous, [key]: value }));
    setSuccess(false);
    setError(null);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(false);
    if (invalidMoney.length > 0) {
      setError("Use exact rupee amounts like 1,25,000.50, (500.00) or -500.00. Leave unknown fields blank.");
      return;
    }
    if (invalidCounts.length > 0) {
      setError("Bounce and presented-debit counts must be whole numbers (0 or more), or blank.");
      return;
    }
    const note = form.review_note.trim();
    if (!note) {
      setError("Add a review note explaining what you checked or corrected.");
      return;
    }

    const payload: Record<string, unknown> = {
      review_note: note,
      emi_confirmed: form.emi_confirmed,
    };
    if (form.counsellor.trim()) payload.counsellor = form.counsellor.trim();
    for (const field of MONEY_FIELDS) {
      const value = form[field.key].trim();
      payload[field.key] = value === "" ? null : value;
    }
    payload.inward_bounces = form.inward_bounces.trim() === "" ? null : Number(form.inward_bounces);
    payload.presented_debits = form.presented_debits.trim() === "" ? null : Number(form.presented_debits);

    setSubmitting(true);
    try {
      const response = await fetch(
        `/api/financial/periods/${encodeURIComponent(period.id)}/review`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const body = (await response.json().catch(() => null)) as
        | { error?: { message?: string } }
        | null;
      if (!response.ok) {
        setError(body?.error?.message ?? "The review could not be saved. Try again.");
        return;
      }
      setSuccess(true);
      setForm((previous) => ({ ...previous, review_note: "" }));
      router.refresh();
    } catch {
      setError("The server could not be reached. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-3 space-y-4" noValidate>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {MONEY_FIELDS.map((field) => {
          const invalid = form[field.key].trim() !== "" && parseRupeeToPaise(form[field.key]) === null;
          return (
            <div key={field.key}>
              <label
                htmlFor={`${period.id}-${field.key}`}
                className="mb-1.5 block text-[11px] font-medium text-subtle"
              >
                {field.label} (₹)
              </label>
              <input
                id={`${period.id}-${field.key}`}
                inputMode="decimal"
                autoComplete="off"
                value={form[field.key]}
                onChange={(event) => setField(field.key, event.target.value)}
                placeholder="Unknown"
                aria-invalid={invalid || undefined}
                className={cn(
                  "tabular h-9 w-full rounded-lg border border-line bg-white px-2.5 text-[12.5px] text-ink outline-none placeholder:text-subtle focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/25",
                  invalid && "border-danger focus-visible:border-danger focus-visible:ring-danger/20",
                )}
              />
            </div>
          );
        })}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div>
          <label
            htmlFor={`${period.id}-bounces`}
            className="mb-1.5 block text-[11px] font-medium text-subtle"
          >
            Inward bounces
          </label>
          <input
            id={`${period.id}-bounces`}
            inputMode="numeric"
            autoComplete="off"
            value={form.inward_bounces}
            onChange={(event) => setField("inward_bounces", event.target.value)}
            placeholder="Unknown"
            className="tabular h-9 w-full rounded-lg border border-line bg-white px-2.5 text-[12.5px] text-ink outline-none placeholder:text-subtle focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/25"
          />
        </div>
        <div>
          <label
            htmlFor={`${period.id}-presented`}
            className="mb-1.5 block text-[11px] font-medium text-subtle"
          >
            Presented debits
          </label>
          <input
            id={`${period.id}-presented`}
            inputMode="numeric"
            autoComplete="off"
            value={form.presented_debits}
            onChange={(event) => setField("presented_debits", event.target.value)}
            placeholder="Unknown"
            className="tabular h-9 w-full rounded-lg border border-line bg-white px-2.5 text-[12.5px] text-ink outline-none placeholder:text-subtle focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/25"
          />
        </div>
        <div>
          <label
            htmlFor={`${period.id}-counsellor`}
            className="mb-1.5 block text-[11px] font-medium text-subtle"
          >
            Counsellor name (optional)
          </label>
          <input
            id={`${period.id}-counsellor`}
            autoComplete="off"
            maxLength={80}
            value={form.counsellor}
            onChange={(event) => setField("counsellor", event.target.value)}
            placeholder="Your name"
            className="h-9 w-full rounded-lg border border-line bg-white px-2.5 text-[12.5px] text-ink outline-none placeholder:text-subtle focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/25"
          />
        </div>
        <div className="flex items-end">
          <label className="flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-line bg-white px-2.5 text-[12px] font-medium text-ink">
            <input
              type="checkbox"
              checked={form.emi_confirmed}
              onChange={(event) => setField("emi_confirmed", event.target.checked)}
              className="size-3.5 accent-[#2563eb]"
            />
            EMI values confirmed
          </label>
        </div>
      </div>

      <div
        aria-live="polite"
        className={cn(
          "flex items-start gap-2 rounded-xl border px-3 py-2.5 text-[12px] leading-relaxed",
          diff === 0n
            ? "border-[#C5E7D6] bg-[#EDF8F2] text-[#0F7A50]"
            : diff !== null
              ? "border-[#F0CFCF] bg-[#FEF1F1] text-[#A83232]"
              : "border-[#F2DAB0] bg-[#FEF5E7] text-[#91600F]",
        )}
      >
        {diff === 0n ? (
          <>
            <CheckCircle2 aria-hidden className="mt-0.5 size-3.5 shrink-0" strokeWidth={2.1} />
            <span>
              <strong className="font-semibold">Balanced.</strong> Opening + credits − debits
              = closing exactly ({formatPaiseString(period.opening_paise)} +{" "}
              {formatPaiseString(form.total_credits)} − {formatPaiseString(form.total_debits)} ={" "}
              {formatPaiseString(form.closing)}).
            </span>
          </>
        ) : diff !== null ? (
          <>
            <CircleAlert aria-hidden className="mt-0.5 size-3.5 shrink-0" strokeWidth={2.1} />
            <span>
              <strong className="font-semibold">Not balanced.</strong> Opening + credits −
              debits − closing differs by{" "}
              <span className="tabular font-semibold">
                ₹{formatPaise(diff < 0n ? -diff : diff)}
              </span>
              {diff < 0n ? " (closing is higher)" : " (closing is lower)"}. Saving will keep
              this month as needs review.
            </span>
          </>
        ) : coreInvalid ? (
          <>
            <CircleAlert aria-hidden className="mt-0.5 size-3.5 shrink-0" strokeWidth={2.1} />
            <span>Enter exact amounts like 1,25,000.50 — invalid amount format.</span>
          </>
        ) : (
          <>
            <CircleAlert aria-hidden className="mt-0.5 size-3.5 shrink-0" strokeWidth={2.1} />
            <span>
              {allFourFilled
                ? "Enter exact amounts like 1,25,000.50 to check the balance."
                : "Fill opening, closing, total credits and total debits to check the balance live. Blank means unknown (never zero)."}
            </span>
          </>
        )}
      </div>

      <div>
        <label
          htmlFor={`${period.id}-note`}
          className="mb-1.5 block text-[11px] font-medium text-subtle"
        >
          Review note (required)
        </label>
        <textarea
          id={`${period.id}-note`}
          rows={2}
          maxLength={500}
          value={form.review_note}
          onChange={(event) => setField("review_note", event.target.value)}
          placeholder="What did you check or correct against the statement?"
          className="w-full rounded-lg border border-line bg-white px-2.5 py-2 text-[12.5px] leading-relaxed text-ink outline-none placeholder:text-subtle focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/25"
        />
      </div>

      {error ? (
        <p role="alert" className="flex items-start gap-1.5 rounded-lg border border-[#F0CFCF] bg-[#FEF1F1] px-3 py-2 text-[12px] text-[#A83232]">
          <CircleAlert aria-hidden className="mt-0.5 size-3.5 shrink-0" />
          {error}
        </p>
      ) : null}
      {success ? (
        <p role="status" className="flex items-start gap-1.5 rounded-lg border border-[#C5E7D6] bg-[#EDF8F2] px-3 py-2 text-[12px] text-[#0F7A50]">
          <CheckCircle2 aria-hidden className="mt-0.5 size-3.5 shrink-0" />
          Review saved and the risk snapshot was recomputed from verified periods only.
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#2563eb] px-3.5 text-[12.5px] font-medium text-white transition-colors outline-none hover:bg-navy-700 focus-visible:ring-2 focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? (
            <Loader2 aria-hidden className="size-3.5 animate-spin" />
          ) : (
            <Save aria-hidden className="size-3.5" />
          )}
          {submitting ? "Saving & recomputing…" : "Save review & recompute"}
        </button>
        <p className="text-[11.5px] text-subtle">
          Saving re-runs the exact BigInt balance check; only verified months feed the band.
        </p>
      </div>
    </form>
  );
}
