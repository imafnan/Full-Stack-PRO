import { contactFormSchema } from "@/validations";
import { connectDB } from "@/lib/mongodb";
import { apiOk, handleRouteError, parseAndValidate } from "@/lib/api-response";
import { requirePermission } from "@/lib/auth";
import { env } from "@/lib/env";
import { emailTemplates } from "@/lib/email-templates";
import { sendTransactionalEmail } from "@/lib/email";
import { ContactMessageModel } from "@/models/Crm";
import { NotificationModel } from "@/models/System";

export const runtime = "nodejs";

export async function GET(request: Request) {
  try {
    await requirePermission("crm:read", request);
    await connectDB();
    const items = await ContactMessageModel.find().sort({ createdAt: -1 }).lean();
    return apiOk(items);
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function POST(request: Request) {
  try {
    const body = await parseAndValidate(request, contactFormSchema);
    await connectDB();

    const message = await ContactMessageModel.create(body);
    await NotificationModel.create({
      audience: "admin",
      title: `New Contact: ${message.subject}`,
      body: `${message.fullName} (${message.email}) sent a message.`,
      type: "contact",
      link: "/admin/cms",
    });

    const visitorEmail = emailTemplates.contactConfirmation({
      name: message.fullName,
      subject: message.subject,
    });
    const adminEmail = emailTemplates.adminInquiryAlert({
      name: message.fullName,
      email: message.email,
      summary: `${message.subject}\n\n${message.message}`,
    });

    const [visitorDelivery, adminDelivery] = await Promise.all([
      sendTransactionalEmail({ to: message.email, template: "contact_confirmation", ...visitorEmail }),
      sendTransactionalEmail({
        to: env.ADMIN_NOTIFICATION_EMAIL,
        template: "admin_contact_alert",
        ...adminEmail,
      }),
    ]);

    return apiOk(
      {
        id: message._id.toString(),
        emailStatus: { visitor: visitorDelivery.status, admin: adminDelivery.status },
      },
      "Your message has been submitted successfully.",
      201
    );
  } catch (err) {
    return handleRouteError(err);
  }
}
