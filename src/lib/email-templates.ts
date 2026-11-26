function escapeHtml(input: string): string {
  return input
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function layout(title: string, bodyHtml: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" /><title>${escapeHtml(title)}</title></head>
<body style="margin:0;padding:24px;background:#080808;color:#ffffff;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Inter,sans-serif;">
  <div style="max-width:600px;margin:0 auto;background:#151515;border:1px solid #262626;border-radius:12px;overflow:hidden;">
    <div style="padding:24px 28px;border-bottom:1px solid #262626;background:#080808;">
      <span style="display:inline-block;font-weight:700;letter-spacing:0.12em;font-size:14px;color:#ffffff;">AFNAN ALAM ANAN</span>
      <span style="display:inline-block;width:8px;height:8px;border-radius:999px;background:#801CFF;margin-left:8px;"></span>
    </div>
    <div style="padding:28px;line-height:1.6;color:#e4e4e7;font-size:15px;">
      ${bodyHtml}
    </div>
    <div style="padding:18px 28px;border-top:1px solid #262626;font-size:12px;color:#a1a1aa;background:#080808;">
      AFNAN ALAM ANAN — Software Engineering & Digital Solutions
    </div>
  </div>
</body>
</html>`;
}

export interface RenderedEmail {
  subject: string;
  html: string;
  text: string;
}

export const emailTemplates = {
  contactConfirmation(params: { name: string; subject: string }): RenderedEmail {
    const subject = `Received: ${params.subject}`;
    return {
      subject,
      html: layout(
        subject,
        `<h2 style="margin-top:0;color:#fff;">Thank you, ${escapeHtml(params.name)}</h2>
         <p>Your message regarding <strong>${escapeHtml(params.subject)}</strong> has been received. I will review it and respond shortly.</p>`
      ),
      text: `Thank you, ${params.name}. Your message regarding "${params.subject}" has been received.`,
    };
  },

  adminInquiryAlert(params: {
    name: string;
    email: string;
    referenceNumber?: string;
    summary: string;
  }): RenderedEmail {
    const subject = params.referenceNumber
      ? `New Project Inquiry [${params.referenceNumber}] — ${params.name}`
      : `New Contact Message — ${params.name}`;
    return {
      subject,
      html: layout(
        subject,
        `<h2 style="margin-top:0;color:#fff;">${escapeHtml(subject)}</h2>
         <p><strong>From:</strong> ${escapeHtml(params.name)} (${escapeHtml(params.email)})</p>
         <p style="white-space:pre-wrap;background:#080808;padding:14px;border-radius:8px;border:1px solid #262626;">${escapeHtml(params.summary)}</p>`
      ),
      text: `${subject}\nFrom: ${params.name} <${params.email}>\n\n${params.summary}`,
    };
  },

  meetingConfirmation(params: {
    name: string;
    meetingTitle: string;
    formattedTime: string;
    timezone: string;
    meetingUrl?: string;
    manageUrl: string;
  }): RenderedEmail {
    const subject = `Meeting Confirmed: ${params.meetingTitle}`;
    return {
      subject,
      html: layout(
        subject,
        `<h2 style="margin-top:0;color:#fff;">Your meeting is booked</h2>
         <p>Hi ${escapeHtml(params.name)},</p>
         <p><strong>Session:</strong> ${escapeHtml(params.meetingTitle)}<br/>
         <strong>Time:</strong> ${escapeHtml(params.formattedTime)} (${escapeHtml(params.timezone)})</p>
         ${params.meetingUrl ? `<p><strong>Meeting Link:</strong> <a href="${escapeHtml(params.meetingUrl)}" style="color:#801CFF;">${escapeHtml(params.meetingUrl)}</a></p>` : ""}
         <p style="margin-top:20px;"><a href="${escapeHtml(params.manageUrl)}" style="display:inline-block;padding:10px 18px;background:#801CFF;color:#fff;text-decoration:none;border-radius:6px;font-weight:600;">Manage / Reschedule Booking</a></p>`
      ),
      text: `Meeting confirmed: ${params.meetingTitle} at ${params.formattedTime} (${params.timezone}). Manage: ${params.manageUrl}`,
    };
  },

  clientInvitation(params: { name: string; inviteUrl: string }): RenderedEmail {
    const subject = "You are invited to the AFNAN ALAM ANAN Client Portal";
    return {
      subject,
      html: layout(
        subject,
        `<h2 style="margin-top:0;color:#fff;">Welcome, ${escapeHtml(params.name)}</h2>
         <p>Your private client portal account is ready. Track milestones, review proposals, download invoices, and message directly.</p>
         <p><a href="${escapeHtml(params.inviteUrl)}" style="display:inline-block;padding:10px 18px;background:#801CFF;color:#fff;text-decoration:none;border-radius:6px;font-weight:600;">Accept Invitation & Set Password</a></p>`
      ),
      text: `Welcome ${params.name}. Activate your client portal account: ${params.inviteUrl}`,
    };
  },

  passwordReset(params: { resetUrl: string }): RenderedEmail {
    const subject = "Password Reset Request";
    return {
      subject,
      html: layout(
        subject,
        `<h2 style="margin-top:0;color:#fff;">Reset your password</h2>
         <p>Click the button below to choose a new password. This link expires in 30 minutes.</p>
         <p><a href="${escapeHtml(params.resetUrl)}" style="display:inline-block;padding:10px 18px;background:#801CFF;color:#fff;text-decoration:none;border-radius:6px;font-weight:600;">Reset Password</a></p>`
      ),
      text: `Reset your password (expires in 30 minutes): ${params.resetUrl}`,
    };
  },

  invoiceDelivery(params: {
    clientName: string;
    invoiceNumber: string;
    totalFormatted: string;
    dueDate: string;
    shareUrl: string;
  }): RenderedEmail {
    const subject = `Invoice ${params.invoiceNumber} — ${params.totalFormatted}`;
    return {
      subject,
      html: layout(
        subject,
        `<h2 style="margin-top:0;color:#fff;">Invoice ${escapeHtml(params.invoiceNumber)}</h2>
         <p>Hello ${escapeHtml(params.clientName)},</p>
         <p>An invoice for <strong>${escapeHtml(params.totalFormatted)}</strong> has been issued (due ${escapeHtml(params.dueDate)}).</p>
         <p><a href="${escapeHtml(params.shareUrl)}" style="display:inline-block;padding:10px 18px;background:#801CFF;color:#fff;text-decoration:none;border-radius:6px;font-weight:600;">View & Download Invoice</a></p>`
      ),
      text: `Invoice ${params.invoiceNumber} (${params.totalFormatted}), due ${params.dueDate}. View: ${params.shareUrl}`,
    };
  },

  quotationDelivery(params: {
    clientName: string;
    quotationNumber: string;
    projectTitle: string;
    totalFormatted: string;
    shareUrl: string;
  }): RenderedEmail {
    const subject = `Proposal ${params.quotationNumber} — ${params.projectTitle}`;
    return {
      subject,
      html: layout(
        subject,
        `<h2 style="margin-top:0;color:#fff;">Proposal ${escapeHtml(params.quotationNumber)}</h2>
         <p>Hello ${escapeHtml(params.clientName)},</p>
         <p>Your proposal for <strong>${escapeHtml(params.projectTitle)}</strong> (${escapeHtml(params.totalFormatted)}) is ready for review.</p>
         <p><a href="${escapeHtml(params.shareUrl)}" style="display:inline-block;padding:10px 18px;background:#801CFF;color:#fff;text-decoration:none;border-radius:6px;font-weight:600;">Review Proposal</a></p>`
      ),
      text: `Proposal ${params.quotationNumber} for ${params.projectTitle} (${params.totalFormatted}). Review: ${params.shareUrl}`,
    };
  },
};
