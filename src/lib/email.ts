import nodemailer from 'nodemailer';

/**
 * Outgoing e-mail for invoices/receipts + tickets, sent from the association's
 * Google Workspace mailbox (biedriba@driftaskola.lv) over SMTP.
 *
 * Configure via env (Vercel for the auto-after-payment webhook, and .env.local
 * for the LOCAL admin "send by e-mail" action):
 *   SMTP_HOST=smtp.gmail.com
 *   SMTP_PORT=465
 *   SMTP_USER=biedriba@driftaskola.lv
 *   SMTP_PASS=<Google App Password>      (16 chars, no spaces)
 *   EMAIL_FROM="Drifta Skola <biedriba@driftaskola.lv>"   (optional)
 *
 * If SMTP isn't configured it's a safe no-op (logs what it would send) so the
 * rest of the flow keeps working.
 */

export type EmailAttachment = {
  filename: string;
  content: Uint8Array;
  contentType?: string;
};

function smtp() {
  return {
    host: process.env.SMTP_HOST,
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
    port: Number(process.env.SMTP_PORT || 465),
  };
}

export function isEmailConfigured(): boolean {
  const { host, user, pass } = smtp();
  return Boolean(host && user && pass);
}

export async function sendEmail(opts: {
  to: string;
  subject: string;
  text: string;
  html?: string;
  attachments?: EmailAttachment[];
}): Promise<{ sent: boolean; error?: string }> {
  const { host, user, pass, port } = smtp();
  if (!host || !user || !pass) {
    console.log(
      `[email] not configured — would send to ${opts.to}: "${opts.subject}" ` +
        `(${opts.attachments?.length ?? 0} attachment(s))`
    );
    return { sent: false };
  }

  const from = process.env.EMAIL_FROM || `Drifta Skola <${user}>`;
  try {
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465, // 465 = implicit TLS; 587 = STARTTLS
      auth: { user, pass },
    });
    await transporter.sendMail({
      from,
      to: opts.to,
      subject: opts.subject,
      text: opts.text,
      html: opts.html,
      attachments: (opts.attachments ?? []).map((a) => ({
        filename: a.filename,
        content: Buffer.from(a.content),
        contentType: a.contentType,
      })),
    });
    return { sent: true };
  } catch (err) {
    console.error('[email] send failed:', err);
    return { sent: false, error: String(err) };
  }
}
