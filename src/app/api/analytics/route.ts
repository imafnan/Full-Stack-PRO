import { connectDB } from "@/lib/mongodb";
import { apiOk, handleRouteError } from "@/lib/api-response";
import { hashToken, requirePermission } from "@/lib/auth";
import { PortfolioProjectModel } from "@/models/Cms";
import { ClientModel, LeadModel } from "@/models/Crm";
import { ClientProjectModel, TaskModel } from "@/models/ClientProject";
import { MeetingModel } from "@/models/Booking";
import { ExpenseModel, InvoiceModel, PaymentModel } from "@/models/Finance";
import { AnalyticsEventModel } from "@/models/System";

export const runtime = "nodejs";

export async function GET(request: Request) {
  try {
    await requirePermission("analytics:read", request);
    await connectDB();

    const [
      totalPageViews,
      uniqueVisitorsAgg,
      portfolioProjectsCount,
      clientProjects,
      clientsCount,
      newLeadsCount,
      upcomingMeetingsCount,
      pendingTasksCount,
      invoices,
      payments,
      expenses,
    ] = await Promise.all([
      AnalyticsEventModel.countDocuments({ eventType: "page_view" }),
      AnalyticsEventModel.distinct("visitorHash", { eventType: "page_view" }),
      PortfolioProjectModel.countDocuments(),
      ClientProjectModel.find().select("status").lean(),
      ClientModel.countDocuments(),
      LeadModel.countDocuments({ status: "new_inquiry" }),
      MeetingModel.countDocuments({ status: { $in: ["pending", "confirmed"] }, startAt: { $gte: new Date() } }),
      TaskModel.countDocuments({ status: { $ne: "done" } }),
      InvoiceModel.find().select("status currency totalMinor amountPaidMinor balanceMinor").lean(),
      PaymentModel.find().select("currency amountMinor").lean(),
      ExpenseModel.find().select("currency amountMinor").lean(),
    ]);

    const revenueByCurrency: Record<string, number> = {};
    for (const p of payments) {
      revenueByCurrency[p.currency] = (revenueByCurrency[p.currency] ?? 0) + p.amountMinor;
    }
    const expensesByCurrency: Record<string, number> = {};
    for (const e of expenses) {
      expensesByCurrency[e.currency] = (expensesByCurrency[e.currency] ?? 0) + e.amountMinor;
    }
    const outstandingByCurrency: Record<string, number> = {};
    for (const inv of invoices) {
      if (["sent", "partially_paid", "overdue"].includes(inv.status)) {
        outstandingByCurrency[inv.currency] = (outstandingByCurrency[inv.currency] ?? 0) + inv.balanceMinor;
      }
    }

    return apiOk({
      traffic: { totalPageViews, uniqueVisitors: uniqueVisitorsAgg.length },
      portfolioProjectsCount,
      activeClientProjects: clientProjects.filter((p) => !["completed", "cancelled"].includes(p.status)).length,
      completedClientProjects: clientProjects.filter((p) => p.status === "completed").length,
      clientsCount,
      newLeadsCount,
      upcomingMeetingsCount,
      pendingTasksCount,
      invoicesSummary: {
        total: invoices.length,
        paid: invoices.filter((i) => i.status === "paid").length,
        unpaid: invoices.filter((i) => ["sent", "partially_paid"].includes(i.status)).length,
        overdue: invoices.filter((i) => i.status === "overdue").length,
      },
      revenueByCurrency,
      expensesByCurrency,
      outstandingByCurrency,
    });
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function POST(request: Request) {
  try {
    await connectDB();
    const body = (await request.json().catch(() => ({}))) as {
      eventType?: string;
      path?: string;
      entitySlug?: string;
      referrerHost?: string;
      deviceCategory?: string;
    };
    const valid = new Set([
      "page_view",
      "project_view",
      "service_view",
      "contact_conversion",
      "meeting_booking",
      "project_inquiry",
    ]);
    if (!valid.has(String(body.eventType)) || typeof body.path !== "string") {
      return apiOk({ recorded: false });
    }
    const dayBucket = new Date().toISOString().slice(0, 10);
    const visitorHash = hashToken(
      `${request.headers.get("x-forwarded-for") || "anon"}:${request.headers.get("user-agent") || ""}:${dayBucket}`
    ).slice(0, 24);
    await AnalyticsEventModel.create({
      eventType: body.eventType,
      path: body.path.slice(0, 250),
      entitySlug: (body.entitySlug || "").slice(0, 120),
      referrerHost: (body.referrerHost || "direct").slice(0, 120),
      deviceCategory: ["desktop", "tablet", "mobile"].includes(String(body.deviceCategory))
        ? body.deviceCategory
        : "unknown",
      visitorHash,
    });
    return apiOk({ recorded: true }, "Analytics event recorded", 201);
  } catch (err) {
    return handleRouteError(err);
  }
}
