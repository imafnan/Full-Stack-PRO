import { createInvoiceSchema } from "@/validations";
import { connectDB } from "@/lib/mongodb";
import { apiOk, AppApiError, handleRouteError, parseAndValidate } from "@/lib/api-response";
import { requirePermission } from "@/lib/auth";
import { env } from "@/lib/env";
import { calculateInvoiceTotals } from "@/lib/money";
import { ClientModel } from "@/models/Crm";
import { SiteSettingsModel } from "@/models/Cms";
import { InvoiceModel, nextSequentialNumber } from "@/models/Finance";
import { recordAuditLog } from "@/models/System";

export const runtime = "nodejs";

export async function GET(request: Request) {
  try {
    await requirePermission("finance:read", request);
    await connectDB();
    const invoices = await InvoiceModel.find().sort({ createdAt: -1 }).lean();
    return apiOk(invoices);
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function POST(request: Request) {
  try {
    const actor = await requirePermission("finance:write", request);
    const body = await parseAndValidate(request, createInvoiceSchema);
    await connectDB();

    const [client, settings] = await Promise.all([
      ClientModel.findById(body.clientId).lean(),
      SiteSettingsModel.findOne({ singletonKey: "primary" }).lean(),
    ]);
    if (!client) throw AppApiError.notFound("Client not found");

    const calc = calculateInvoiceTotals({
      items: body.items,
      discountMinor: body.discountMinor,
      taxRateBps: body.taxRateBps,
    });
    const invoiceNumber = await nextSequentialNumber("INV");

    const invoice = await InvoiceModel.create({
      invoiceNumber,
      clientId: client._id,
      projectId: body.projectId || null,
      clientSnapshot: {
        name: client.name,
        company: client.company,
        email: client.email,
        address: client.address,
      },
      businessSnapshot: {
        name: settings?.brandName || "AFNAN ALAM ANAN",
        email: settings?.contactEmail || env.EMAIL_FROM,
        address: settings?.businessAddress || "Dhaka, Bangladesh",
      },
      items: calc.items,
      currency: body.currency,
      subtotalMinor: calc.subtotalMinor,
      discountMinor: calc.discountMinor,
      taxRateBps: body.taxRateBps,
      taxMinor: calc.taxMinor,
      totalMinor: calc.totalMinor,
      amountPaidMinor: 0,
      balanceMinor: calc.totalMinor,
      status: "draft",
      issueDate: new Date(body.issueDate),
      dueDate: new Date(body.dueDate),
      paymentInstructions: body.paymentInstructions || "",
      notes: body.notes || "",
      terms: body.terms || "",
    });

    await recordAuditLog({
      actorId: actor.id,
      actorEmail: actor.email,
      action: "invoice.create",
      resourceType: "invoice",
      resourceId: invoice._id.toString(),
    });

    return apiOk(invoice, "Invoice created", 201);
  } catch (err) {
    return handleRouteError(err);
  }
}
