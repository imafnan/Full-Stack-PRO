import { connectDB } from "@/lib/mongodb";
import { apiOk, handleRouteError } from "@/lib/api-response";
import { requirePermission } from "@/lib/auth";
import { PaymentModel } from "@/models/Finance";

export const runtime = "nodejs";

export async function GET(request: Request) {
  try {
    await requirePermission("finance:read", request);
    await connectDB();
    const payments = await PaymentModel.find()
      .populate("clientId", "name company")
      .populate("invoiceId", "invoiceNumber")
      .sort({ paidAt: -1 })
      .lean();
    return apiOk(payments);
  } catch (err) {
    return handleRouteError(err);
  }
}
