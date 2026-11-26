import { newsletterSubscribeSchema } from "@/validations";
import { connectDB } from "@/lib/mongodb";
import { apiOk, handleRouteError, parseAndValidate } from "@/lib/api-response";
import { generateRandomToken } from "@/lib/auth";
import { NewsletterSubscriberModel } from "@/models/Crm";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = await parseAndValidate(request, newsletterSubscribeSchema);
    await connectDB();

    await NewsletterSubscriberModel.findOneAndUpdate(
      { email: body.email },
      {
        $set: { consent: true, status: "subscribed", unsubscribedAt: null },
        $setOnInsert: { unsubscribeToken: generateRandomToken(20) },
      },
      { upsert: true, new: true }
    );
    return apiOk({ subscribed: true }, "Subscribed successfully", 201);
  } catch (err) {
    return handleRouteError(err);
  }
}
