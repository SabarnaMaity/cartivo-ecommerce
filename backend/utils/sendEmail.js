const nodemailer = require('nodemailer');

let cachedTransporter = null;
let cachedAuthKey = null;

const isConfigured = (value) => Boolean(value && !value.startsWith('your_'));

const escapeHtml = (value = '') =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const getTransporter = () => {
  const user = (process.env.GMAIL_USER || '').trim();
  const pass = (process.env.GMAIL_PASS || '').replace(/\s+/g, '');

  if (!isConfigured(user) || !isConfigured(pass)) {
    return null;
  }

  const authKey = `${user}:${pass}`;
  if (!cachedTransporter || cachedAuthKey !== authKey) {
    cachedTransporter = nodemailer.createTransport({
      service: 'gmail',
      auth: { user, pass }
    });
    cachedAuthKey = authKey;
  }

  return { transporter: cachedTransporter, user };
};

const buildCartivoEmail = ({ title, subtitle = '', bodyHtml }) => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
</head>
<body style="margin:0;padding:0;background-color:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;color:#0f172a;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f1f5f9;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background-color:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e2e8f0;box-shadow:0 8px 24px rgba(15,23,42,0.06);">
          <tr>
            <td style="background:linear-gradient(135deg,#fb923c 0%,#f97316 55%,#ea580c 100%);padding:26px 32px;text-align:center;">
              <div style="font-size:26px;font-weight:800;letter-spacing:-0.5px;color:#ffffff;margin-bottom:4px;">Cartivo<span style="color:#fff7ed;">.</span></div>
              <div style="font-size:13px;color:#fff7ed;opacity:0.95;">Everything You Love, Just a Click Away.</div>
            </td>
          </tr>
          <tr>
            <td style="padding:32px;">
              <h1 style="margin:0 0 8px;font-size:22px;font-weight:700;color:#0f172a;">${escapeHtml(title)}</h1>
              ${subtitle ? `<p style="margin:0 0 20px;font-size:14px;color:#64748b;">${escapeHtml(subtitle)}</p>` : ''}
              <div style="font-size:15px;line-height:1.65;color:#334155;">
                ${bodyHtml}
              </div>
            </td>
          </tr>
          <tr>
            <td style="background-color:#f8fafc;padding:20px 32px;border-top:1px solid #e2e8f0;text-align:center;">
              <p style="margin:0 0 4px;font-size:12px;color:#64748b;">This is an automated email from <strong>Cartivo</strong>.</p>
              <p style="margin:0;font-size:12px;color:#94a3b8;">&copy; ${new Date().getFullYear()} Cartivo. All rights reserved.</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`;

const sendEmail = async ({ email, subject, message }) => {
  try {
    const client = getTransporter();
    if (!client) {
      console.log(`Email skipped for ${email}: GMAIL_USER / GMAIL_PASS not configured in backend/.env`);
      return;
    }

    const mailOptions = {
      from: `"Cartivo Support" <${client.user}>`,
      to: email,
      subject,
      html: message
    };

    await client.transporter.sendMail(mailOptions);
    console.log(`Email successfully sent to ${email}`);
  } catch (error) {
    console.error(`Failed to send email to ${email}: ${error.message}`);
  }
};

sendEmail.escapeHtml = escapeHtml;
sendEmail.buildCartivoEmail = buildCartivoEmail;

module.exports = sendEmail;
