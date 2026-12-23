import { describe, expect, it } from "vitest";
import {
  formatBps,
  formatPaise,
  formatPaiseString,
  formatWholeRupees,
  parseRupeeToPaise,
  reconciliationDiff,
} from "@/lib/money";

describe("dashboard money helpers", () => {
  it("parses exact rupee strings to paise", () => {
    expect(parseRupeeToPaise("1,25,000.50")).toBe(12_500_050n);
    expect(parseRupeeToPaise("-500.00")).toBe(-50_000n);
    expect(parseRupeeToPaise("(500.00)")).toBe(-50_000n);
    expect(parseRupeeToPaise("₹ 1,25,000")).toBe(12_500_000n);
    expect(parseRupeeToPaise("12,34,56,78,901.23")).toBe(1_234_567_890_123n);
    expect(parseRupeeToPaise("")).toBeNull();
    expect(parseRupeeToPaise("NaN")).toBeNull();
    expect(parseRupeeToPaise("1,25,000.505")).toBeNull();
  });

  it("formats paise with Indian grouping and keeps missing as —", () => {
    expect(formatPaise(12_500_050n)).toBe("1,25,000.50");
    expect(formatPaise(-50_000n)).toBe("-500.00");
    expect(formatPaiseString("12500050")).toBe("₹1,25,000.50");
    expect(formatPaiseString(null)).toBe("—");
    expect(formatPaiseString("not-a-number")).toBe("—");
  });

  it("formats whole-rupee goals and basis points", () => {
    expect(formatWholeRupees("500000")).toBe("₹5,00,000");
    expect(formatWholeRupees(null)).toBe("—");
    expect(formatBps("3000")).toBe("30.00%");
    expect(formatBps("2550")).toBe("25.50%");
    expect(formatBps(null)).toBe("—");
  });

  it("computes the live balance check in BigInt", () => {
    expect(
      reconciliationDiff({
        opening: "10,000.00",
        credits: "50,000.00",
        debits: "20,000.00",
        closing: "40,000.00",
      }),
    ).toBe(0n);
    expect(
      reconciliationDiff({
        opening: "10,000.00",
        credits: "50,000.00",
        debits: "20,000.00",
        closing: "40,000.01",
      }),
    ).toBe(-1n);
    expect(
      reconciliationDiff({
        opening: "",
        credits: "50,000.00",
        debits: "20,000.00",
        closing: "40,000.00",
      }),
    ).toBeNull();
  });
});
