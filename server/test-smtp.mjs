import 'dotenv/config';
import nodemailer from 'nodemailer';

console.log('=== SMTP CONFIG CHECK ===');
console.log('EMAIL_HOST    :', process.env.EMAIL_HOST);
console.log('EMAIL_PORT    :', process.env.EMAIL_PORT);
console.log('EMAIL_SECURE  :', process.env.EMAIL_SECURE);
console.log('EMAIL_USER    :', process.env.EMAIL_USER);
console.log('EMAIL_APP_PASS: set =', !!process.env.EMAIL_APP_PASSWORD,
  '| length =', process.env.EMAIL_APP_PASSWORD?.replace(/\s/g,'').length);
console.log('EMAIL_FROM    :', process.env.EMAIL_FROM);

const transport = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: Number(process.env.EMAIL_PORT || 465),
  secure: process.env.EMAIL_SECURE !== 'false',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_APP_PASSWORD,
  },
});

console.log('\n=== VERIFYING SMTP CONNECTION ===');
try {
  await transport.verify();
  console.log('✓ SMTP connection verified — credentials are correct');
} catch (err) {
  console.error('✗ SMTP verify failed:', err.code, err.message);
  if (err.code === 'EAUTH') {
    console.error('  → Check EMAIL_USER and EMAIL_APP_PASSWORD');
    console.error('  → Ensure 2-Step Verification is ON at myaccount.google.com');
    console.error('  → App Password must be generated at myaccount.google.com/apppasswords');
  }
  process.exit(1);
}

console.log('\n=== SENDING TEST EMAIL ===');
try {
  const info = await transport.sendMail({
    from: process.env.EMAIL_FROM,
    to: process.env.EMAIL_USER, // send to self — always works
    subject: 'HK Computers — SMTP test',
    html: '<p>SMTP is working. Password reset emails will be delivered.</p>',
  });
  console.log('✓ Email sent — message ID:', info.messageId);
  console.log('\n✓ Gmail SMTP is fully working. Restart the server and test Forgot Password.');
} catch (err) {
  console.error('✗ Send failed:', err.code, err.message);
  process.exit(1);
}
