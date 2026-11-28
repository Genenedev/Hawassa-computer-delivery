import nodemailer from 'nodemailer';

let transport;

export function getEmailTransport() {
  if (
    !process.env.EMAIL_HOST ||
    !process.env.EMAIL_USER ||
    !process.env.EMAIL_APP_PASSWORD
  ) return null;

  if (!transport) {
    transport = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: Number(process.env.EMAIL_PORT || 465),
      secure: process.env.EMAIL_SECURE !== 'false',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_APP_PASSWORD,
      },
    });
  }
  return transport;
}

export async function sendNotificationEmail({ to, subject, text }) {
  const mailTransport = getEmailTransport();
  if (!mailTransport) {
    console.warn(`[Email] ${subject} notification not sent: email is not configured.`);
    return 'not_configured';
  }

  try {
    await mailTransport.sendMail({
      from: process.env.EMAIL_FROM || `Hawassa-Ketema Computers <${process.env.EMAIL_USER}>`,
      to,
      subject,
      text,
    });
    return 'sent';
  } catch (error) {
    console.error(
      '[Email notification] SMTP error:',
      error.code ?? '',
      error.response ?? error.message,
    );
    return 'failed';
  }
}