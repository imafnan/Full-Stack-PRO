import { recordPaymentSchema } from "@/validations";
import { withTransaction } from "@/lib/mongodb";
import { apiOk, AppApiError, handleRouteError, parseAndValidate } from "@/lib/api-response";
import { requirePermission } from "@/lib/auth";
import { InvoiceModel, PaymentModel } from "@/models/Finance";
import { recordAuditLog } from "@/models/System";

export const runtime = "nodejs";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const actor = await requirePermission("finance:write", request);
    const { id } = await context.params;
    const body = await parseAndValidate(request, recordPaymentSchema);

    const result = await withTransaction(async (session) => {
      const invoice = await InvoiceModel.findById(id).session(session ?? null);
      if (!invoice) throw AppApiError.notFound("Invoice not found");
      if (invoice.status === "cancelled") {
        throw AppApiError.badRequest("Cannot record payment on a cancelled invoice");
      }
      if (body.amountMinor > invoice.balanceMinor) {
        throw AppApiError.badRequest("Payment exceeds remaining invoice balance");
      }

      const [payment] = await PaymentModel.create(
        [
          {
            invoiceId: invoice._id,
            clientId: invoice.clientId,
            amountMinor: body.amountMinor,
            currency: invoice.currency,
            method: body.method,
            verificationType: "manual_recorded",
            transactionReference: body.transactionReference || "",
            notes: body.notes || "",
            paidAt: body.paidAt ? new Date(body.paidAt) : new Date(),
            recordedBy: actor.id,
          },
        ],
        session ? { session } : undefined
      );

      invoice.amountPaidMinor += body.amountMinor;
      invoice.balanceMinor = Math.max(0, invoice.totalMinor - invoice.amountPaidMinor);
      invoice.status = invoice.balanceMinor === 0 ? "paid" : "partially_paid";
      await invoice.save(session ? { session } : undefined);

      return { invoice, payment };
    });

    await recordAuditLog({
      actorId: actor.id,
      actorEmail: actor.email,
      action: "payment.record_manual",
      resourceType: "invoice",
      resourceId: id,
      metadata: { amountMinor: body.amountMinor, method: body.method },
    });

    return apiOk(result, "Manual payment recorded", 201);
  } catch (err) {
    return handleRouteError(err);
  }
}
