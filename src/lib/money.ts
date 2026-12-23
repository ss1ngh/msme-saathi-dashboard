/**
 * Exact money helpers for the Financial Advisory UI. Mirrors the API's BigInt parsing so the
 * counsellor's live balance check matches the server's reconciliation gate.
 */

/** Parse an exact rupee string ("1,25,000.50", "(500.00)", "₹ 500") to integer paise; null if invalid/missing. */
export function parseRupeeToPaise(value: string | null | undefined): bigint | null {
  if (typeof value !== "string") return null;
  let s = value.trim().replace(/[\u00a0\u2009\u202f]/g, " ");
  if (!s) return null;
  let negative = false;
  if (/^\(.*\)$/.test(s)) {
    negative = true;
    s = s.slice(1, -1).trim();
  }
  s = s.replace(/^(?:₹|rs\.?|inr)\s*/i, "").trim();
  if (s.startsWith("-")) {
    negative = !negative;
    s = s.slice(1).trim();
  } else if (s.startsWith("+")) {
    s = s.slice(1).trim();
  }
  s = s.replace(/[,\s]/g, "");
  if (!/^\d+(?:\.\d{1,2})?$/.test(s)) return null;
  const [whole, fraction = ""] = s.split(".");
  const paise = BigInt(whole) * 100n + BigInt((fraction + "00").slice(0, 2));
  return negative && paise !== 0n ? -paise : paise;
}

/** Format integer paise with Indian grouping: 12500050n -> "1,25,000.50". */
export function formatPaise(paise: bigint): string {
  const negative = paise < 0n;
  const abs = negative ? -paise : paise;
  const whole = (abs / 100n).toString();
  const frac = (abs % 100n).toString().padStart(2, "0");
  let grouped = whole;
  if (whole.length > 3) {
    const last3 = whole.slice(-3);
    const rest = whole.slice(0, -3);
    grouped = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ",") + "," + last3;
  }
  return `${negative ? "-" : ""}${grouped}.${frac}`;
}

/** Format an API paise string (BigInt as decimal string) for display; missing stays an em dash. */
export function formatPaiseString(value: string | null | undefined, withSymbol = true): string {
  if (value == null || value === "") return "—";
  try {
    const formatted = formatPaise(BigInt(value));
    return withSymbol ? `₹${formatted}` : formatted;
  } catch {
    return "—";
  }
}

/** Format a whole-rupee string (e.g. self-declared loan goal "500000") with Indian grouping. */
export function formatWholeRupees(value: string | null | undefined): string {
  if (value == null || value === "") return "—";
  if (!/^-?\d+$/.test(value.trim())) return value;
  try {
    return `₹${formatPaise(BigInt(value.trim()) * 100n).replace(/\.00$/, "")}`;
  } catch {
    return "—";
  }
}

/** Format basis points as a percentage (e.g. "3000" -> "30.00%"). */
export function formatBps(bps: string | null | undefined): string {
  if (bps == null || bps === "") return "—";
  try {
    const value = BigInt(bps);
    const negative = value < 0n;
    const abs = negative ? -value : value;
    return `${negative ? "-" : ""}${abs / 100n}.${(abs % 100n).toString().padStart(2, "0")}%`;
  } catch {
    return "—";
  }
}

/** Live BigInt balance check: opening + credits - debits - closing. Missing inputs return null. */
export function reconciliationDiff(input: {
  opening: string | null;
  credits: string | null;
  debits: string | null;
  closing: string | null;
}): bigint | null {
  const opening = parseRupeeToPaise(input.opening);
  const credits = parseRupeeToPaise(input.credits);
  const debits = parseRupeeToPaise(input.debits);
  const closing = parseRupeeToPaise(input.closing);
  if (opening === null || credits === null || debits === null || closing === null) return null;
  return opening + credits - debits - closing;
}
