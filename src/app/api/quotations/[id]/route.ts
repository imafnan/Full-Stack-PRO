import { NextResponse } from "next/server";
import { connectDB, withTransaction } from "@/lib/mongodb";
import { apiOk, AppApiError, handleRouteError } from "@/lib/api-response";
import { generateRandomToken, hashToken, requirePermission } from "@/lib/auth";
import { env } from "@/lib/env";
import { formatMinorCurrency } from "@/lib/money";
import { emailTemplates } from "@/lib/email-templates";
import { sendTransactionalEmail } from "@/lib/email";
import { generateFinancialPdfBuffer } from "@/lib/pdf";
import { SiteSettingsModel } from "@/models/Cms";
import { ClientProjectModel } from "@/models/ClientProject";
import { InvoiceModel, nextSequentialNumber, QuotationModel } from "@/models/Finance";

export const runtime = "nodejs";

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    await requirePermission("finance:read", request);
    const { id } = await context.params;
    await connectDB();

    const quote = await QuotationModel.findById(id).lean();
    if (!quote) throw AppApiError.notFound("Quotation not found");

    const url = new URL(request.url);
    if (url.searchParams.get("format") === "pdf") {
      const settings = await SiteSettingsModel.findOne({ singletonKey: "primary" }).lean();
      const pdf = await generateFinancialPdfBuffer({
        kind: "QUOTATION",
        documentNumber: quote.quotationNumber,
        status: quote.status,
        issueDate: new Date(quote.createdAt).toISOString().slice(0, 10),
        dueOrValidDate: new Date(quote.validUntil).toISOString().slice(0, 10),
        currency: quote.currency,
        businessName: settings?.brandName || "AFNAN ALAM ANAN",
        businessEmail: settings?.contactEmail || env.EMAIL_FROM,
        businessAddress: settings?.businessAddress || "Dhaka, Bangladesh",
        clientName: quote.clientSnapshot?.name || "Client",
        clientCompany: quote.clientSnapshot?.company || "",
        clientEmail: quote.clientSnapshot?.email || "",
        projectTitle: quote.projectTitle,
        items: quote.items,
        subtotalMinor: quote.subtotalMinor,
        discountMinor: quote.discountMinor,
        taxMinor: quote.taxMinor,
        totalMinor: quote.totalMinor,
        notes: quote.notes,
        terms: quote.terms,
      });
      return new NextResponse(new Uint8Array(pdf), {
        status: 200,
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `attachment; filename="${quote.quotationNumber}.pdf"`,
        },
      });
    }

    return apiOk(quote);
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    await requirePermission(["finance:write", "projects:write"], request);
    const { id } = await context.params;
    const body = (await request.json().catch(() => ({}))) as { action?: "send" | "convert" };
    await connectDB();

    if (body.action === "send") {
      const quote = await QuotationModel.findById(id);
      if (!quote) throw AppApiError.notFound("Quotation not found");
      const rawToken = generateRandomToken(24);
      quote.shareTokenHash = hashToken(rawToken);
      quote.shareTokenExpiresAt = quote.validUntil;
      quote.status = "sent";
      await quote.save();

      const shareUrl = `${env.NEXT_PUBLIC_SITE_URL}/shared/quotation/${rawToken}`;
      const rendered = emailTemplates.quotationDelivery({
        clientName: quote.clientSnapshot?.name || "Client",
        quotationNumber: quote.quotationNumber,
        projectTitle: quote.projectTitle,
        totalFormatted: formatMinorCurrency(quote.totalMinor, quote.currency),
        shareUrl,
      });
      const delivery = await sendTransactionalEmail({
        to: quote.clientSnapshot?.email || "",
        template: "quotation_delivery",
        ...rendered,
      });
      return apiOk({ quotation: quote, shareUrl, emailStatus: delivery.status }, "Quotation sent");
    }

    if (body.action === "convert") {
      const result = await withTransaction(async (session) => {
        const quote = await QuotationModel.findById(id).session(session ?? null);
        if (!quote) throw AppApiError.notFound("Quotation not found");
        if (quote.status === "converted") throw AppApiError.conflict("Already converted");
        if (quote.status !== "accepted") {
          throw AppApiError.badRequest("Only accepted quotations can be converted");
        }

        const [project] = await ClientProjectModel.create(
          [
            {
              clientId: quote.clientId,
              title: quote.projectTitle,
              scope: quote.projectScope,
              budgetMinor: quote.totalMinor,
              currency: quote.currency,
              status: "planning",
            },
          ],
          session ? { session } : undefined
        );

        const settings = await SiteSettingsModel.findOne({ singletonKey: "primary" }).lean();
        const invoiceNumber = await nextSequentialNumber("INV");
        const [invoice] = await InvoiceModel.create(
          [
            {
              invoiceNumber,
              clientId: quote.clientId,
              projectId: project!._id,
              clientSnapshot: {
                name: quote.clientSnapshot?.name || "Client",
                company: quote.clientSnapshot?.company || "",
                email: quote.clientSnapshot?.email || "",
                address: "",
              },
              businessSnapshot: {
                name: settings?.brandName || "AFNAN ALAM ANAN",
                email: settings?.contactEmail || env.EMAIL_FROM,
                address: settings?.businessAddress || "Dhaka, Bangladesh",
              },
              items: quote.items,
              currency: quote.currency,
              subtotalMinor: quote.subtotalMinor,
              discountMinor: quote.discountMinor,
              taxRateBps: quote.taxRateBps,
              taxMinor: quote.taxMinor,
              totalMinor: quote.totalMinor,
              amountPaidMinor: 0,
              balanceMinor: quote.totalMinor,
              status: "draft",
              issueDate: new Date(),
              dueDate: new Date(Date.now() + 14 * 86_400_000),
              terms: quote.terms,
              notes: quote.notes,
            },
          ],
          session ? { session } : undefined
        );

        quote.status = "converted";
        quote.convertedProjectId = project!._id;
        quote.convertedInvoiceId = invoice!._id;
        await quote.save(session ? { session } : undefined);
        return { quotation: quote, project, invoice };
      });
      return apiOk(result, "Quotation converted into project and draft invoice", 201);
    }

    throw AppApiError.badRequest("Specify action: 'send' or 'convert'");
  } catch (err) {
    return handleRouteError(err);
  }
}
