import crypto from "node:crypto";
import { projectInquirySchema } from "@/validations";
import { connectDB } from "@/lib/mongodb";
import { apiOk, handleRouteError, parseAndValidate } from "@/lib/api-response";
import { env } from "@/lib/env";
import { emailTemplates } from "@/lib/email-templates";
import { sendTransactionalEmail } from "@/lib/email";
import { LeadActivityModel, LeadModel } from "@/models/Crm";
import { NotificationModel } from "@/models/System";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = await parseAndValidate(request, projectInquirySchema);
    await connectDB();

    const referenceNumber = `INQ-${new Date().getUTCFullYear()}-${crypto
      .randomBytes(3)
      .toString("hex")
      .toUpperCase()}`;

    const lead = await LeadModel.create({
      referenceNumber,
      name: body.fullName,
      email: body.email,
      phone: body.phone,
      company: body.company,
      projectType: body.projectType,
      requiredServices: body.requiredServices,
      requirements: body.requirements,
      features: body.features,
      objectives: body.objectives,
      budget: body.budget,
      budgetRange: body.budgetRange,
      currency: body.currency,
      deadline: body.deadline,
      referenceUrls: body.referenceUrls,
      attachmentKeys: body.attachmentKeys,
      status: "new_inquiry",
    });

    await Promise.all([
      LeadActivityModel.create({
        leadId: lead._id,
        type: "created",
        note: `Project inquiry ${referenceNumber} submitted from website.`,
      }),
      NotificationModel.create({
        audience: "admin",
        title: `New Project Inquiry [${referenceNumber}]`,
        body: `${lead.name} — ${lead.currency} ${lead.budgetRange || lead.budget || "TBD"}`,
        type: "lead",
        link: "/admin/leads",
      }),
    ]);

    const adminEmail = emailTemplates.adminInquiryAlert({
      name: lead.name,
      email: lead.email,
      referenceNumber,
      summary: `Services: ${lead.requiredServices.join(", ")}\n\n${lead.requirements}`,
    });
    const delivery = await sendTransactionalEmail({
      to: env.ADMIN_NOTIFICATION_EMAIL,
      template: "admin_project_inquiry",
      ...adminEmail,
    });

    return apiOk(
      { id: lead._id.toString(), referenceNumber, notificationEmailStatus: delivery.status },
      "Project inquiry received successfully.",
      201
    );
  } catch (err) {
    return handleRouteError(err);
  }
}
