import mongoose from "mongoose";
import { apiOk } from "@/lib/api-response";
import { isGoogleCalendarConfigured, isMongoConfigured, isR2Configured } from "@/lib/env";

export const runtime = "nodejs";

export async function GET() {
  return apiOk({
    status: "ok",
    runtime: "nextjs-nodejs",
    timestamp: new Date().toISOString(),
    databaseConfigured: isMongoConfigured,
    databaseReadyState: mongoose.connection.readyState,
    integrations: {
      cloudflareR2: isR2Configured,
      googleCalendar: isGoogleCalendarConfigured,
    },
  });
}
