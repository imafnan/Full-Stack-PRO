import { connectDB } from "@/lib/mongodb";
import { apiOk, AppApiError, handleRouteError } from "@/lib/api-response";
import { requireClientUser } from "@/lib/auth";
import { QuotationModel } from "@/models/Finance";
import { NotificationModel } from "@/models/System";

export const runtime = "nodejs";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireClientUser(request);
    const { id } = await context.params;
    const body = (await request.json().catch(() => ({}))) as { action?: "accept" | "reject"; reason?: string };
    await connectDB();

    const quote = await QuotationModel.findOne({ _id: id, clientId: user.clientId });
    if (!quote) throw AppApiError.notFound("Quotation not found");
    if (quote.status !== "sent") {
      throw AppApiError.badRequest(`Quotation in status "${quote.status}" cannot be updated`);
    }

    if (body.action === "accept") {
      quote.status = "accepted";
      quote.acceptedAt = new Date();
      await quote.save();
      await NotificationModel.create({
        audience: "admin",
        title: `Proposal Accepted: ${quote.quotationNumber}`,
        body: `${user.name} accepted "${quote.projectTitle}".`,
        type: "quotation",
        link: "/admin/quotations",
      });
      return apiOk(quote, "Proposal accepted");
    }

    if (body.action === "reject") {
      quote.status = "rejected";
      quote.rejectedAt = new Date();
      quote.rejectionReason = body.reason || "";
      await quote.save();
      return apiOk(quote, "Proposal declined");
    }

    throw AppApiError.badRequest("Invalid action");
  } catch (err) {
    return handleRouteError(err);
  }
}
