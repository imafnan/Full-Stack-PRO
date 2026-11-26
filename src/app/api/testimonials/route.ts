import { connectDB } from "@/lib/mongodb";
import { apiOk, handleRouteError } from "@/lib/api-response";
import { FaqModel, TestimonialModel } from "@/models/Cms";

export const runtime = "nodejs";

export async function GET() {
  try {
    await connectDB();
    const [testimonials, faqs] = await Promise.all([
      TestimonialModel.find({ approved: true }).sort({ featured: -1, displayOrder: 1 }).lean(),
      FaqModel.find({ published: true }).sort({ displayOrder: 1 }).lean(),
    ]);
    return apiOk({ testimonials, faqs });
  } catch (err) {
    return handleRouteError(err);
  }
}
