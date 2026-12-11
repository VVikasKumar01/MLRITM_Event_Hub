// Backend/utils/emailService.js
const nodemailer = require('nodemailer');
const { escapeHtml, maskEmail } = require('./sanitize');
const { isValidRedirectUrl } = require('./safeRedirect');

let transporter = null;

function getTransporter() {
  if (transporter) return transporter;
  if (!process.env.GMAIL_USER || !process.env.GMAIL_APP_PASSWORD) return null;
  transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.GMAIL_USER,
      pass: process.env.GMAIL_APP_PASSWORD,
    },
  });
  return transporter;
}

async function sendRegistrationConfirmationEmail({
  to,
  recipientName,
  registrationId,
  eventTitle,
  participationType,
  teamName,
  members = [],
  eventDate,
  venue,
  originalRegistrationUrl
}) {
  const t = getTransporter();
  if (!t) {
    console.log('ℹ️ Email notifications skipped — GMAIL_USER / GMAIL_APP_PASSWORD not configured');
    return;
  }

  const safeEventTitle = escapeHtml(eventTitle);
  const safeRecipient = escapeHtml(recipientName);
  const safeRegId = escapeHtml(registrationId);
  const safeType = escapeHtml(participationType);
  const safeTeamName = escapeHtml(teamName);
  const safeDate = escapeHtml(eventDate || 'Scheduled Date');
  const safeVenue = escapeHtml(venue || 'Campus');
  const safeRedirectUrl = isValidRedirectUrl(originalRegistrationUrl) ? escapeHtml(originalRegistrationUrl) : '';

  const subject = `✅ Registration Confirmed: ${String(eventTitle || 'Event').slice(0, 80)} [${registrationId}]`;

  const memberRows = members.map((m, i) => `
    <tr>
      <td style="padding:8px 12px;border-bottom:1px solid rgba(255,255,255,0.06);font-size:13px;color:#e8f4f8;">${i + 1}. ${escapeHtml(m.fullName)} ${m.isTeamLeader ? '<span style="color:#ffd700;font-size:11px;">(Leader)</span>' : ''}</td>
      <td style="padding:8px 12px;border-bottom:1px solid rgba(255,255,255,0.06);font-size:12px;color:#00f5ff;font-family:monospace;">${escapeHtml(m.rollNumber)}</td>
      <td style="padding:8px 12px;border-bottom:1px solid rgba(255,255,255,0.06);font-size:12px;color:#7a9aaa;">${escapeHtml(m.branch)} · ${escapeHtml(m.year)} (${escapeHtml(m.section)})</td>
    </tr>
  `).join('');

  const html = `
  <!DOCTYPE html>
  <html>
  <head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
  <body style="margin:0;padding:0;background:#0A0B0F;font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
    <div style="max-width:620px;margin:30px auto;background:#0e121d;border:1px solid rgba(0,245,255,0.25);border-radius:8px;overflow:hidden;box-shadow:0 12px 40px rgba(0,0,0,0.6);">
      
      <!-- Brand Header -->
      <div style="background:linear-gradient(135deg,#06080e 0%,#111728 100%);padding:32px 36px;border-bottom:2px solid #00f5ff;text-align:center;">
        <div style="font-family:monospace;font-size:10px;letter-spacing:4px;color:#8b5cf6;text-transform:uppercase;margin-bottom:8px;">COLLEGE EVENTS HUB · PLATFORM</div>
        <div style="font-size:24px;font-weight:900;letter-spacing:2px;color:#00f5ff;">VALOROUS<span style="color:#ffd700;"> 2K26</span></div>
        <div style="font-size:12px;color:#7a9aaa;margin-top:4px;">Centralized Student Event Registration</div>
      </div>

      <!-- Success Callout -->
      <div style="background:rgba(0,245,255,0.05);padding:24px 36px;text-align:center;border-bottom:1px solid rgba(0,245,255,0.1);">
        <div style="font-size:36px;margin-bottom:8px;">🎯</div>
        <div style="font-size:20px;font-weight:700;color:#e8f4f8;">Registration Successfully Recorded!</div>
        <div style="color:#7a9aaa;font-size:13px;margin-top:6px;">Hello <strong style="color:#00f5ff;">${safeRecipient}</strong>, your college event entry is locked in.</div>
      </div>

      <!-- Details -->
      <div style="padding:28px 36px;">
        <!-- Reg ID Badge -->
        <div style="background:rgba(255,215,0,0.06);border:1px solid rgba(255,215,0,0.3);border-radius:6px;padding:16px 20px;text-align:center;margin-bottom:24px;">
          <div style="font-size:10px;letter-spacing:3px;color:#ffd700;font-family:monospace;text-transform:uppercase;">Registration Reference ID</div>
          <div style="font-size:22px;font-weight:900;color:#ffd700;letter-spacing:3px;font-family:monospace;margin:6px 0;">${safeRegId}</div>
          <div style="font-size:11px;color:#7a9aaa;">Quote this reference ID at event check-in or queries</div>
        </div>

        <!-- Event info -->
        <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:20px;border-collapse:collapse;">
          <tr>
            <td style="padding:10px 0;border-bottom:1px solid rgba(255,255,255,0.06);color:#7a9aaa;font-size:13px;width:35%;">Event Title:</td>
            <td style="padding:10px 0;border-bottom:1px solid rgba(255,255,255,0.06);color:#e8f4f8;font-weight:600;font-size:14px;">${safeEventTitle}</td>
          </tr>
          <tr>
            <td style="padding:10px 0;border-bottom:1px solid rgba(255,255,255,0.06);color:#7a9aaa;font-size:13px;">Participation:</td>
            <td style="padding:10px 0;border-bottom:1px solid rgba(255,255,255,0.06);color:#00f5ff;font-size:13px;">${safeType}${safeTeamName ? ` (Team: ${safeTeamName})` : ''}</td>
          </tr>
          <tr>
            <td style="padding:10px 0;border-bottom:1px solid rgba(255,255,255,0.06);color:#7a9aaa;font-size:13px;">Date & Venue:</td>
            <td style="padding:10px 0;border-bottom:1px solid rgba(255,255,255,0.06);color:#e8f4f8;font-size:13px;">${safeDate} · ${safeVenue}</td>
          </tr>
        </table>

        <!-- Members Breakdown -->
        <div style="margin-bottom:24px;">
          <div style="font-size:11px;font-family:monospace;letter-spacing:2px;color:#8b5cf6;text-transform:uppercase;margin-bottom:10px;">Registered Participants (${members.length})</div>
          <table width="100%" cellpadding="0" cellspacing="0" style="background:#06080e;border:1px solid rgba(255,255,255,0.08);border-radius:4px;border-collapse:collapse;">
            ${memberRows}
          </table>
        </div>

        <!-- External Organizer Notice -->
        ${safeRedirectUrl ? `
        <div style="background:rgba(139,92,246,0.08);border:1px solid rgba(139,92,246,0.3);border-radius:6px;padding:16px 20px;margin-bottom:20px;">
          <div style="font-weight:700;color:#c084fc;font-size:13px;margin-bottom:6px;">⚠️ Important Next Step: Official Organizer Form</div>
          <div style="color:#7a9aaa;font-size:12px;line-height:1.6;">
            Your internal college registration is confirmed. If this event requires an additional submission on the organizer's platform (Google Form/Portal), complete it using this link:
          </div>
          <div style="margin-top:12px;text-align:center;">
            <a href="${safeRedirectUrl}" target="_blank" rel="noopener noreferrer" style="display:inline-block;background:#8b5cf6;color:#ffffff;text-decoration:none;font-weight:700;font-size:12px;letter-spacing:1px;padding:10px 22px;border-radius:4px;text-transform:uppercase;">Complete Official Form →</a>
          </div>
        </div>
        ` : ''}

        <div style="border-top:1px solid rgba(255,255,255,0.08);padding-top:16px;color:#7a9aaa;font-size:12px;line-height:1.7;">
          <strong>Reminder:</strong> Carry your college ID card on event day. For support or updates, reach out to your department event coordinator.
        </div>
      </div>

      <!-- Footer -->
      <div style="background:#06080e;padding:18px 36px;border-top:1px solid rgba(255,255,255,0.08);text-align:center;color:#64748b;font-size:11px;font-family:monospace;">
        © 2026 College Events Hub | Valorous 2K26 Platform · MLRITM Hyderabad
      </div>
    </div>
  </body>
  </html>
  `;

  try {
    await t.sendMail({
      from: `"College Events Hub" <${process.env.GMAIL_USER}>`,
      to,
      subject,
      html
    });
    console.log(`📧 Confirmation email dispatched to ${maskEmail(to)} [${registrationId}]`);
  } catch (err) {
    console.error(`❌ Failed to send confirmation email to ${maskEmail(to)}:`, err.message);
  }
}

async function sendWithdrawalCompletedEmail({
  to,
  recipientName,
  registrationId,
  eventTitle,
  reason,
  adminNote
}) {
  const t = getTransporter();
  if (!t) {
    console.log('ℹ️ Withdrawal email skipped — GMAIL_USER / GMAIL_APP_PASSWORD not configured');
    return;
  }

  const safeTitle = escapeHtml(eventTitle);
  const safeName = escapeHtml(recipientName);
  const safeRegId = escapeHtml(registrationId);
  const safeReason = escapeHtml(reason);
  const safeNote = escapeHtml(adminNote);

  const subject = `Registration Withdrawn: ${String(eventTitle || 'Event').slice(0, 80)} [${registrationId}]`;
  const html = `
  <!DOCTYPE html>
  <html>
  <head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
  <body style="margin:0;padding:0;background:#f8fafc;font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
    <div style="max-width:600px;margin:28px auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">
      <div style="background:#0f172a;padding:24px 32px;color:#ffffff;">
        <div style="font-family:monospace;font-size:11px;letter-spacing:2px;color:#38bdf8;text-transform:uppercase;">College Events Hub</div>
        <div style="font-size:20px;font-weight:700;margin-top:6px;">Registration Withdrawal Completed</div>
      </div>
      <div style="padding:26px 32px;color:#334155;font-size:14px;line-height:1.65;">
        <p style="margin-top:0;">Hello <strong>${safeName}</strong>,</p>
        <p>Your cancellation request for <strong>${safeTitle}</strong> (Reference ID: <code style="font-family:monospace;color:#0369a1;font-weight:700;">${safeRegId}</code>) has been reviewed and completed by the event administrator.</p>
        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:14px 16px;margin:18px 0;">
          <div style="font-size:11px;font-family:monospace;color:#64748b;text-transform:uppercase;margin-bottom:4px;">Submitted Reason</div>
          <div style="color:#0f172a;">${safeReason}</div>
          ${safeNote ? `<div style="font-size:11px;font-family:monospace;color:#64748b;text-transform:uppercase;margin-top:12px;margin-bottom:4px;">Administrator Note</div><div style="color:#0f172a;">${safeNote}</div>` : ''}
        </div>
        <p style="margin-bottom:0;color:#64748b;font-size:13px;">Your seat has been released. You may register again if plans change before the deadline.</p>
      </div>
    </div>
  </body>
  </html>
  `;

  try {
    await t.sendMail({
      from: `"College Events Hub" <${process.env.GMAIL_USER}>`,
      to,
      subject,
      html
    });
    console.log(`📧 Withdrawal confirmation dispatched to ${maskEmail(to)} [${registrationId}]`);
  } catch (err) {
    console.error(`❌ Failed to send withdrawal email to ${maskEmail(to)}:`, err.message);
  }
}

module.exports = {
  sendRegistrationConfirmationEmail,
  sendWithdrawalCompletedEmail
};

