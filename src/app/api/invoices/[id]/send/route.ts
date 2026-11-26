import { connectDB } from "@/lib/mongodb";
import { apiOk, AppApiError, handleRouteError } from "@/lib/api-response";
import { generateRandomToken, hashToken, requirePermission } from "@/lib/auth";
import { env } from "@/lib/env";
import { formatMinorCurrency } from "@/lib/money";
import { emailTemplates } from "@/lib/email-templates";
import { sendTransactionalEmail } from "@/lib/email";
import { InvoiceModel } from "@/models/Finance";

export const runtime = "nodejs";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    await requirePermission("finance:write", request);
    const { id } = await context.params;
    await connectDB();

    const invoice = await InvoiceModel.findById(id);
    if (!invoice) throw AppApiError.notFound("Invoice not found");
    if (invoice.status === "cancelled") {
      throw AppApiError.badRequest("Cancelled invoices cannot be sent");
    }

    const rawToken = generateRandomToken(24);
    invoice.shareTokenHash = hashToken(rawToken);
    invoice.shareTokenExpiresAt = new Date(Date.now() + 30 * 86_400_000);
    if (invoice.status === "draft") invoice.status = "sent";
    invoice.sentAt = new Date();
    await invoice.save();

    const shareUrl = `${env.NEXT_PUBLIC_SITE_URL}/shared/invoice/${rawToken}`;
    const rendered = emailTemplates.invoiceDelivery({
      clientName: invoice.clientSnapshot?.name || "Client",
      invoiceNumber: invoice.invoiceNumber,
      totalFormatted: formatMinorCurrency(invoice.totalMinor, invoice.currency),
      dueDate: invoice.dueDate.toISOString().slice(0, 10),
      shareUrl,
    });
    const delivery = await sendTransactionalEmail({
      to: invoice.clientSnapshot?.email || "",
      template: "invoice_delivery",
      ...rendered,
    });

    return apiOk({ invoice, shareUrl, emailStatus: delivery.status }, "Invoice issued");
  } catch (err) {
    return handleRouteError(err);
  }
}
