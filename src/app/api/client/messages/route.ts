import { connectDB } from "@/lib/mongodb";
import { apiOk, AppApiError, handleRouteError } from "@/lib/api-response";
import { requireClientUser } from "@/lib/auth";
import { ConversationModel, MessageModel } from "@/models/Crm";
import { NotificationModel } from "@/models/System";

export const runtime = "nodejs";

export async function GET(request: Request) {
  try {
    const user = await requireClientUser(request);
    await connectDB();
    const messages = await MessageModel.find({ clientId: user.clientId }).sort({ createdAt: 1 }).lean();
    return apiOk(messages);
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireClientUser(request);
    const body = (await request.json()) as { body?: string };
    const text = String(body.body || "").trim();
    if (!text) throw AppApiError.badRequest("Message body is required");
    await connectDB();

    let convo = await ConversationModel.findOne({ clientId: user.clientId });
    if (!convo) {
      convo = await ConversationModel.create({
        clientId: user.clientId,
        subject: "Project Communication",
      });
    }

    const msg = await MessageModel.create({
      conversationId: convo._id,
      clientId: user.clientId,
      senderUserId: user.id,
      senderRole: "client",
      senderName: user.name,
      body: text,
    });
    convo.lastMessageAt = new Date();
    await convo.save();

    await NotificationModel.create({
      audience: "admin",
      title: `Client Message from ${user.name}`,
      body: text.slice(0, 140),
      type: "message",
      link: "/admin",
    });

    return apiOk(msg, "Message sent", 201);
  } catch (err) {
    return handleRouteError(err);
  }
}
