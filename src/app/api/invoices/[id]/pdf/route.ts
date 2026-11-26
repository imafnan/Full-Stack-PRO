import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { AppApiError, handleRouteError } from "@/lib/api-response";
import { requireAuth } from "@/lib/auth";
import { generateFinancialPdfBuffer } from "@/lib/pdf";
import { InvoiceModel } from "@/models/Finance";

export const runtime = "nodejs";

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireAuth(request);
    const { id } = await context.params;
    await connectDB();

    const query: Record<string, unknown> = { _id: id };
    if (user.role === "client") {
      if (!user.clientId) throw AppApiError.forbidden("No client account linked");
      query.clientId = user.clientId;
      query.status = { $ne: "draft" };
    } else if (user.role !== "super_admin" && !user.permissions.includes("finance:read")) {
      throw AppApiError.forbidden("Insufficient permissions");
    }

    const invoice = await InvoiceModel.findOne(query).lean();
    if (!invoice) throw AppApiError.notFound("Invoice not found");

    const pdf = await generateFinancialPdfBuffer({
      kind: "INVOICE",
      documentNumber: invoice.invoiceNumber,
      status: invoice.status,
      issueDate: new Date(invoice.issueDate).toISOString().slice(0, 10),
      dueOrValidDate: new Date(invoice.dueDate).toISOString().slice(0, 10),
      currency: invoice.currency,
      businessName: invoice.businessSnapshot?.name || "AFNAN ALAM ANAN",
      businessEmail: invoice.businessSnapshot?.email || "",
      businessAddress: invoice.businessSnapshot?.address || "",
      clientName: invoice.clientSnapshot?.name || "Client",
      clientCompany: invoice.clientSnapshot?.company || "",
      clientEmail: invoice.clientSnapshot?.email || "",
      clientAddress: invoice.clientSnapshot?.address || "",
      items: invoice.items,
      subtotalMinor: invoice.subtotalMinor,
      discountMinor: invoice.discountMinor,
      taxMinor: invoice.taxMinor,
      totalMinor: invoice.totalMinor,
      amountPaidMinor: invoice.amountPaidMinor,
      balanceMinor: invoice.balanceMinor,
      notes: invoice.notes,
      terms: invoice.terms,
      paymentInstructions: invoice.paymentInstructions,
    });

    return new NextResponse(new Uint8Array(pdf), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${invoice.invoiceNumber}.pdf"`,
      },
    });
  } catch (err) {
    return handleRouteError(err);
  }
}
