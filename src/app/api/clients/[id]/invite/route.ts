import { connectDB } from "@/lib/mongodb";
import { apiOk, AppApiError, handleRouteError } from "@/lib/api-response";
import { generateRandomToken, hashToken, requirePermission } from "@/lib/auth";
import { env } from "@/lib/env";
import { emailTemplates } from "@/lib/email-templates";
import { sendTransactionalEmail } from "@/lib/email";
import { ClientModel } from "@/models/Crm";
import { InvitationModel } from "@/models/User";

export const runtime = "nodejs";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const actor = await requirePermission("crm:write", request);
    const { id } = await context.params;
    await connectDB();

    const client = await ClientModel.findById(id);
    if (!client) throw AppApiError.notFound("Client not found");

    const rawToken = generateRandomToken(32);
    await InvitationModel.create({
      email: client.email,
      name: client.name,
      roleSlug: "client",
      clientId: client._id,
      invitedBy: actor.id,
      tokenHash: hashToken(rawToken),
      expiresAt: new Date(Date.now() + 7 * 86_400_000),
    });

    const inviteUrl = `${env.NEXT_PUBLIC_SITE_URL}/accept-invitation?token=${rawToken}`;
    const rendered = emailTemplates.clientInvitation({ name: client.name, inviteUrl });
    const delivery = await sendTransactionalEmail({
      to: client.email,
      template: "client_invitation",
      ...rendered,
    });

    return apiOk({ inviteUrl, emailStatus: delivery.status }, "Client invitation created", 201);
  } catch (err) {
    return handleRouteError(err);
  }
}
