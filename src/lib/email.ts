import { Resend } from "resend";
import { env } from "./env";
import { BackgroundJobModel, EmailLogModel } from "@/models/System";

export interface SendEmailInput {
  to: string;
  subject: string;
  html: string;
  text: string;
  template: string;
}

export interface SendEmailResult {
  delivered: boolean;
  status: "sent" | "failed" | "unconfigured";
  messageId?: string;
  error?: string;
}

export async function sendTransactionalEmail(input: SendEmailInput): Promise<SendEmailResult> {
  const log = await EmailLogModel.create({
    to: input.to,
    subject: input.subject,
    template: input.template,
    provider: env.RESEND_API_KEY ? "resend" : "unconfigured",
    status: "queued",
    attempts: 1,
  });

  if (!env.RESEND_API_KEY) {
    log.status = "unconfigured";
    log.errorMessage = "RESEND_API_KEY is not configured";
    await log.save();
    return { delivered: false, status: "unconfigured" };
  }

  try {
    const resend = new Resend(env.RESEND_API_KEY);
    const res = await resend.emails.send({
      from: env.EMAIL_FROM,
      to: input.to,
      subject: input.subject,
      html: input.html,
      text: input.text,
    });
    if (res.error) throw new Error(res.error.message);

    log.status = "sent";
    log.providerMessageId = res.data?.id ?? "";
    await log.save();
    return { delivered: true, status: "sent", messageId: log.providerMessageId };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Resend delivery failed";
    log.status = "failed";
    log.errorMessage = message;
    await log.save();
    await BackgroundJobModel.create({
      type: "email.retry",
      payload: { ...input, emailLogId: log._id.toString() },
      status: "pending",
      runAt: new Date(Date.now() + 5 * 60_000),
      lastError: message,
    });
    return { delivered: false, status: "failed", error: message };
  }
}
