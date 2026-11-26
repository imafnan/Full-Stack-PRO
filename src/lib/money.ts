import type { CurrencyCode, InvoiceLineItem } from "@/types";

export interface InvoiceCalculationInput {
  items: Array<{
    description: string;
    quantity: number;
    unitPriceMinor: number;
  }>;
  discountMinor?: number;
  taxRateBps?: number;
  amountPaidMinor?: number;
}

export interface InvoiceCalculationResult {
  items: InvoiceLineItem[];
  subtotalMinor: number;
  discountMinor: number;
  taxableMinor: number;
  taxMinor: number;
  totalMinor: number;
  amountPaidMinor: number;
  balanceMinor: number;
}

export function calculateInvoiceTotals(input: InvoiceCalculationInput): InvoiceCalculationResult {
  if (!input.items.length) {
    throw new Error("Invoice must contain at least one line item");
  }

  const normalizedItems: InvoiceLineItem[] = input.items.map((item) => {
    if (item.quantity <= 0) throw new Error("Line item quantity must be positive");
    if (!Number.isInteger(item.unitPriceMinor) || item.unitPriceMinor < 0) {
      throw new Error("Unit price must be a non-negative integer in minor units");
    }
    return {
      description: item.description,
      quantity: item.quantity,
      unitPriceMinor: item.unitPriceMinor,
      lineTotalMinor: Math.round(item.quantity * item.unitPriceMinor),
    };
  });

  const subtotalMinor = normalizedItems.reduce((sum, item) => sum + item.lineTotalMinor, 0);
  const rawDiscount = input.discountMinor ?? 0;
  if (!Number.isInteger(rawDiscount) || rawDiscount < 0) {
    throw new Error("Discount must be a non-negative integer in minor units");
  }
  const discountMinor = Math.min(rawDiscount, subtotalMinor);
  const taxableMinor = subtotalMinor - discountMinor;

  const taxRateBps = input.taxRateBps ?? 0;
  if (!Number.isInteger(taxRateBps) || taxRateBps < 0 || taxRateBps > 10000) {
    throw new Error("Tax rate basis points must be between 0 and 10000");
  }
  const taxMinor = Math.round((taxableMinor * taxRateBps) / 10000);
  const totalMinor = taxableMinor + taxMinor;
  const amountPaidMinor = Math.max(0, Math.min(input.amountPaidMinor ?? 0, totalMinor));

  return {
    items: normalizedItems,
    subtotalMinor,
    discountMinor,
    taxableMinor,
    taxMinor,
    totalMinor,
    amountPaidMinor,
    balanceMinor: totalMinor - amountPaidMinor,
  };
}

export function formatMinorCurrency(amountMinor: number, currency: CurrencyCode = "BDT"): string {
  const major = amountMinor / 100;
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(major);
  } catch {
    return `${currency} ${major.toFixed(2)}`;
  }
}

export function toSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}
