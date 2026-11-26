import { createQuotationSchema } from "@/validations";
import { connectDB } from "@/lib/mongodb";
import { apiOk, AppApiError, handleRouteError, parseAndValidate } from "@/lib/api-response";
import { requirePermission } from "@/lib/auth";
import { calculateInvoiceTotals } from "@/lib/money";
import { ClientModel } from "@/models/Crm";
import { nextSequentialNumber, QuotationModel } from "@/models/Finance";

export const runtime = "nodejs";

export async function GET(request: Request) {
  try {
    await requirePermission("finance:read", request);
    await connectDB();
    const quotes = await QuotationModel.find().sort({ createdAt: -1 }).lean();
    return apiOk(quotes);
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function POST(request: Request) {
  try {
    await requirePermission("finance:write", request);
    const body = await parseAndValidate(request, createQuotationSchema);
    await connectDB();

    const client = await ClientModel.findById(body.clientId).lean();
    if (!client) throw AppApiError.notFound("Client not found");
    const calc = calculateInvoiceTotals({
      items: body.items,
      discountMinor: body.discountMinor,
      taxRateBps: body.taxRateBps,
    });
    const quotationNumber = await nextSequentialNumber("QUO");

    const quote = await QuotationModel.create({
      quotationNumber,
      clientId: client._id,
      clientSnapshot: { name: client.name, company: client.company, email: client.email },
      projectTitle: body.projectTitle,
      projectScope: body.projectScope,
      deliverables: body.deliverables,
      timeline: body.timeline,
      items: calc.items,
      currency: body.currency,
      subtotalMinor: calc.subtotalMinor,
      discountMinor: calc.discountMinor,
      taxRateBps: body.taxRateBps,
      taxMinor: calc.taxMinor,
      totalMinor: calc.totalMinor,
      paymentMilestones: body.paymentMilestones,
      validUntil: new Date(body.validUntil),
      terms: body.terms || "",
      notes: body.notes || "",
      status: "draft",
    });

    return apiOk(quote, "Quotation created", 201);
  } catch (err) {
    return handleRouteError(err);
  }
}
