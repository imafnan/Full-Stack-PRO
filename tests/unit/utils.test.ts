import { describe, expect, it } from "vitest";
import { formatDateShort, formatMinorMoney } from "@/lib/utils";

describe("Frontend utility helpers", () => {
  it("formats minor currency amounts cleanly", () => {
    expect(formatMinorMoney(250_000, "USD")).toContain("2,500.00");
    expect(formatMinorMoney(100_000, "BDT")).toContain("1,000.00");
  });

  it("formats ISO dates and handles null", () => {
    expect(formatDateShort(null)).toBe("—");
    expect(formatDateShort("2026-11-26T00:00:00.000Z")).toContain("2026");
  });
});
