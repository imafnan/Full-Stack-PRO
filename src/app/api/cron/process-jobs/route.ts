import { connectDB } from "@/lib/mongodb";
import { apiOk, AppApiError, handleRouteError } from "@/lib/api-response";
import { env } from "@/lib/env";
import { sendTransactionalEmail } from "@/lib/email";
import { BackgroundJobModel } from "@/models/System";

export const runtime = "nodejs";

/**
 * Vercel Cron endpoint for MongoDB-backed pending jobs (email retries & scheduled reminders).
 * Requires Authorization: Bearer <CRON_SECRET>.
 */
export async function GET(request: Request) {
  try {
    if (env.CRON_SECRET) {
      const authHeader = request.headers.get("authorization");
      if (authHeader !== `Bearer ${env.CRON_SECRET}`) {
        throw AppApiError.unauthorized("Invalid CRON_SECRET");
      }
    }

    await connectDB();
    const dueJobs = await BackgroundJobModel.find({
      status: "pending",
      runAt: { $lte: new Date() },
      attempts: { $lt: 5 },
    })
      .limit(20)
      .sort({ runAt: 1 });

    let processed = 0;
    for (const job of dueJobs) {
      job.status = "processing";
      job.attempts += 1;
      await job.save();

      try {
        if (job.type === "email.retry") {
          const p = job.payload as {
            to: string;
            subject: string;
            html: string;
            text: string;
            template: string;
          };
          const res = await sendTransactionalEmail(p);
          if (!res.delivered && res.status === "failed") {
            throw new Error(res.error || "Email retry failed");
          }
        }
        job.status = "completed";
        await job.save();
        processed += 1;
      } catch (err) {
        job.status = job.attempts >= 5 ? "failed" : "pending";
        job.lastError = err instanceof Error ? err.message : "Job execution error";
        job.runAt = new Date(Date.now() + 15 * 60_000);
        await job.save();
      }
    }

    return apiOk({ processed, checked: dueJobs.length }, "Cron job cycle complete");
  } catch (err) {
    return handleRouteError(err);
  }
}
