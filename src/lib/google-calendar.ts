import crypto from "node:crypto";
import { google } from "googleapis";
import { env, isGoogleCalendarConfigured } from "./env";

export async function createGoogleCalendarMeeting(params: {
  summary: string;
  description: string;
  startUtc: Date;
  endUtc: Date;
  attendeeEmail: string;
  timezone: string;
}): Promise<{ synced: boolean; externalCalendarEventId?: string; meetingUrl?: string }> {
  if (!isGoogleCalendarConfigured) return { synced: false };

  try {
    const auth = new google.auth.OAuth2(env.GOOGLE_CLIENT_ID, env.GOOGLE_CLIENT_SECRET);
    auth.setCredentials({ refresh_token: env.GOOGLE_REFRESH_TOKEN });
    const calendar = google.calendar({ version: "v3", auth });

    const response = await calendar.events.insert({
      calendarId: env.GOOGLE_CALENDAR_ID,
      conferenceDataVersion: 1,
      requestBody: {
        summary: params.summary,
        description: params.description,
        start: { dateTime: params.startUtc.toISOString(), timeZone: params.timezone },
        end: { dateTime: params.endUtc.toISOString(), timeZone: params.timezone },
        attendees: [{ email: params.attendeeEmail }],
        conferenceData: {
          createRequest: {
            requestId: crypto.randomUUID(),
            conferenceSolutionKey: { type: "hangoutsMeet" },
          },
        },
      },
    });

    return {
      synced: true,
      externalCalendarEventId: response.data.id ?? undefined,
      meetingUrl: response.data.hangoutLink ?? undefined,
    };
  } catch (err) {
    console.error("[Google Calendar] Failed to create event:", err);
    return { synced: false };
  }
}

export async function cancelGoogleCalendarMeeting(externalEventId?: string): Promise<void> {
  if (!isGoogleCalendarConfigured || !externalEventId) return;
  try {
    const auth = new google.auth.OAuth2(env.GOOGLE_CLIENT_ID, env.GOOGLE_CLIENT_SECRET);
    auth.setCredentials({ refresh_token: env.GOOGLE_REFRESH_TOKEN });
    const calendar = google.calendar({ version: "v3", auth });
    await calendar.events.delete({
      calendarId: env.GOOGLE_CALENDAR_ID,
      eventId: externalEventId,
    });
  } catch (err) {
    console.error("[Google Calendar] Failed to cancel event:", err);
  }
}
