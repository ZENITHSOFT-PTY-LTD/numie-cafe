import "server-only";
import nodemailer, { type Transporter } from "nodemailer";

export type MailMessage = { to: string; subject: string; html: string; text: string };

let transport: Transporter | null = null;

export function isMailConfigured() {
  const { SMTP_HOST, SMTP_USER, SMTP_PASS, MAIL_FROM } = process.env;
  return Boolean(SMTP_HOST && SMTP_USER && SMTP_PASS && MAIL_FROM);
}

function getTransport() {
  if (transport) return transport;
  const port = Number(process.env.SMTP_PORT || 587);
  transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: port === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
  return transport;
}

/** Sends an email. Never throws: returns false (and logs) when not configured or on failure. */
export async function sendMail(message: MailMessage): Promise<boolean> {
  if (!isMailConfigured()) {
    console.info(`[mail skipped] SMTP not configured — "${message.subject}"`);
    return false;
  }
  try {
    await getTransport().sendMail({
      from: process.env.MAIL_FROM,
      replyTo: process.env.MAIL_REPLY_TO || undefined,
      ...message,
    });
    return true;
  } catch (err) {
    console.error(`[mail failed] "${message.subject}"`, err);
    return false;
  }
}
