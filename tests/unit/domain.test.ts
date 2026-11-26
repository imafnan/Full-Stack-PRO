import { describe, expect, it } from "vitest";
import { calculateInvoiceTotals, formatMinorCurrency } from "@/lib/money";
import { buildAtomicSlotBuckets, generateAvailableSlots } from "@/lib/booking-slots";
import { ROLE_PERMISSIONS } from "@/types";
import { contactFormSchema, createInvoiceSchema, projectInquirySchema } from "@/validations";
import { generateFinancialPdfBuffer } from "@/lib/pdf";

describe("Core domain logic (money, booking slots, validation, permissions, PDFKit)", () => {
  it("calculates integer minor-unit invoice totals cleanly", () => {
    const res = calculateInvoiceTotals({
      items: [
        { description: "Full-Stack Platform", quantity: 1, unitPriceMinor: 250_000 },
        { description: "3D Hero Scene", quantity: 2, unitPriceMinor: 75_000 },
      ],
      discountMinor: 50_000,
      taxRateBps: 1500,
      amountPaidMinor: 100_000,
    });
    expect(res.subtotalMinor).toBe(400_000);
    expect(res.taxMinor).toBe(52_500);
    expect(res.totalMinor).toBe(402_500);
    expect(res.balanceMinor).toBe(302_500);
    expect(formatMinorCurrency(res.totalMinor, "USD")).toContain("4,025.00");
  });

  it("generates timezone-aware UTC slots and prevents overlapping reservations", () => {
    const slots = generateAvailableSlots({
      dateIso: "2030-05-15",
      timezoneOffsetMinutes: 360,
      windows: [{ startMinutes: 600, endMinutes: 720 }],
      durationMinutes: 30,
      bufferBeforeMinutes: 0,
      bufferAfterMinutes: 15,
      minNoticeMinutes: 60,
      nowUtc: new Date("2030-05-14T00:00:00Z"),
      bookedIntervals: [
        { startUtc: new Date("2030-05-15T04:00:00Z"), endUtc: new Date("2030-05-15T04:30:00Z") },
      ],
    });
    expect(slots).toHaveLength(2);
    const buckets = buildAtomicSlotBuckets(
      new Date("2030-05-15T04:00:00Z"),
      new Date("2030-05-15T04:30:00Z"),
      0,
      15
    );
    expect(buckets).toHaveLength(3);
  });

  it("enforces Zod schemas and strict client RBAC isolation", () => {
    expect(
      contactFormSchema.safeParse({
        fullName: "Test",
        email: "user@example.com",
        subject: "Project",
        message: "We need a custom Next.js application.",
        privacyConsent: true,
      }).success
    ).toBe(true);
    expect(
      projectInquirySchema.safeParse({
        fullName: "Founder",
        email: "founder@startup.com",
        projectType: "SaaS",
        requiredServices: ["SaaS Application Development"],
        requirements: "Build a multi-tenant web platform with client portal and invoicing.",
        currency: "USD",
      }).success
    ).toBe(true);
    expect(
      createInvoiceSchema.safeParse({
        clientId: "507f1f77bcf86cd799439011",
        currency: "USD",
        issueDate: "2026-11-26",
        dueDate: "2026-12-10",
        items: [{ description: "Milestone 1", quantity: 1, unitPriceMinor: 100_000 }],
      }).success
    ).toBe(true);
    expect(ROLE_PERMISSIONS.client).toEqual(["client:portal"]);
  });

  it("generates a real PDF buffer using Vercel-compatible PDFKit", async () => {
    const pdf = await generateFinancialPdfBuffer({
      kind: "INVOICE",
      documentNumber: "INV-2026-0001",
      status: "sent",
      issueDate: "2026-11-26",
      dueOrValidDate: "2026-12-10",
      currency: "USD",
      businessName: "AFNAN ALAM ANAN",
      businessEmail: "contact@afnanalam.dev",
      clientName: "Acme Corp",
      clientEmail: "billing@acme.com",
      items: [{ description: "Web Platform", quantity: 1, unitPriceMinor: 250_000, lineTotalMinor: 250_000 }],
      subtotalMinor: 250_000,
      discountMinor: 0,
      taxMinor: 0,
      totalMinor: 250_000,
      amountPaidMinor: 0,
      balanceMinor: 250_000,
    });
    expect(pdf.subarray(0, 4).toString("ascii")).toBe("%PDF");
    expect(pdf.length).toBeGreaterThan(500);
  });
});
