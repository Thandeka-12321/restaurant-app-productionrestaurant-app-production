import nodemailer from 'nodemailer';

const smtpHost = process.env.SMTP_HOST;
const smtpPort = process.env.SMTP_PORT || 587;
const smtpUser = process.env.SMTP_USER;
const smtpPass = process.env.SMTP_PASS;
const fromEmail = process.env.FROM_EMAIL || 'no-reply@restaurant.com';

let transporter;
if (smtpHost && smtpUser && smtpPass) {
  transporter = nodemailer.createTransport({
    host: smtpHost,
    port: Number(smtpPort),
    secure: Number(smtpPort) === 465, // true for 465, false for others
    auth: {
      user: smtpUser,
      pass: smtpPass
    }
  });
} else {
  // Fallback to ethereal for local/dev if not configured
  transporter = null;
}

export const sendMail = async ({ to, subject, html, text }) => {
  if (!transporter) {
    // Lazy-create ethereal transport for dev if no SMTP configured
    const testAccount = await nodemailer.createTestAccount();
    transporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass
      }
    });
  }

  const info = await transporter.sendMail({
    from: fromEmail,
    to,
    subject,
    text,
    html
  });

  // For ethereal or debugging return the preview URL
  return { messageId: info.messageId, preview: nodemailer.getTestMessageUrl(info) };
};

export const sendSpecialCustomerEmail = async (user) => {
  const subject = '⭐ You are now a Special Customer!';
  const html = `
    <div style="font-family: Arial, sans-serif; color: #333;">
      <h2 style="color: #0A7E40">Congratulations ${user.name} 🎉</h2>
      <p>You have placed more than 5 delivered orders and are now a <strong>Special Customer</strong>.</p>
      <p style="font-size:18px;">⭐ ⭐ ⭐ ⭐ ⭐</p>
      <p>Enjoy exclusive perks and offers. Thank you for being a loyal customer.</p>
      <p>— The Restaurant Team</p>
    </div>
  `;

  return sendMail({ to: user.email, subject, html, text: `You are now a Special Customer!` });
};
