
import { Resend } from 'resend';
import { env } from '../config/env.js';

// ==========================================
// RESEND CONFIGURATION
// ==========================================

const resend = env.resend.apiKey
  ? new Resend(env.resend.apiKey)
  : null;

// ==========================================
// HTML ESCAPING (SECURITY)
// ==========================================

const esc = (s = '') =>
  String(s).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[c]));

// ==========================================
// HTML TABLE ROW HELPER
// ==========================================

const row = (k, v) =>
  v
    ? `<tr>
         <td style="padding:6px 12px;color:#666">
           ${esc(k)}
         </td>
         <td style="padding:6px 12px">
           <b>${esc(v)}</b>
         </td>
       </tr>`
    : '';

// ==========================================
// COMMON EMAIL SENDER
// ==========================================

async function sendEmail(payload) {
  if (!resend) {
    console.warn('Resend API key missing. Email skipped.');
    return;
  }

  const { data, error } = await resend.emails.send({
    from: env.email.from,
    ...payload,
  });

  if (error) {
    console.error('Resend Email Error:', error.message);
    throw new Error(error.message);
  }

  console.log('Email sent successfully:', data?.id);

  return data;
}

// ==========================================
// ADMIN ENQUIRY NOTIFICATION
// ==========================================

export async function sendEnquiryNotification(e) {
  if (!resend || !env.notifyEmail) {
    console.warn(
      'Email not configured: skipping editor notification'
    );
    return;
  }

  await sendEmail({
    to: env.notifyEmail,

    replyTo: e.email,

    subject: `New enquiry: ${e.serviceType} from ${e.fullName}`,

    html: `
      <div style="
        font-family:Arial,sans-serif;
        max-width:650px;
        margin:auto;
        color:#222;
        line-height:1.6;
      ">

        <h2 style="color:#6d28d9">
          New Project Enquiry
        </h2>

        <p>
          A new video editing enquiry has been received
          through your FrameCraft Studio website.
        </p>

        <table style="
          width:100%;
          border-collapse:collapse;
          background:#f9fafb;
        ">
          ${row('Name', e.fullName)}
          ${row('Email', e.email)}
          ${row('WhatsApp', e.whatsapp)}
          ${row('Company', e.companyName)}
          ${row('Service', e.serviceType)}
          ${row('Video Type', e.videoType)}
          ${row('Duration', e.videoDuration)}
          ${row('Number of Videos', e.numberOfVideos)}
          ${row('Budget', e.budget)}
          ${row('Deadline', e.deadline?.toDateString())}
          ${row('Reference URL', e.referenceUrl)}
          ${row('Footage Link', e.footageLink)}
        </table>

        <h3>Project Description</h3>

        <p style="
          white-space:pre-wrap;
          background:#f3f4f6;
          padding:15px;
          border-radius:8px;
        ">
          ${esc(e.projectDescription)}
        </p>

        <p style="color:#666;font-size:13px">
          FrameCraft Studio - Admin Notification
        </p>

      </div>
    `,
  });
}

// ==========================================
// CLIENT ENQUIRY CONFIRMATION
// ==========================================

export async function sendClientConfirmation(e) {
  if (!resend) {
    console.warn(
      'Resend API key missing. Client confirmation skipped.'
    );
    return;
  }

  await sendEmail({
    to: e.email,

    subject: 'We received your video editing enquiry',

    html: `
      <div style="
        font-family:Arial,sans-serif;
        max-width:600px;
        margin:auto;
        color:#222;
        line-height:1.7;
      ">

        <h2 style="color:#6d28d9">
          Thank You for Your Enquiry!
        </h2>

        <p>
          Hi ${esc(e.fullName)},
        </p>

        <p>
          Thank you for contacting
          <b>FrameCraft Studio</b>.
        </p>

        <p>
          We have successfully received your enquiry
          regarding <b>${esc(e.serviceType)}</b>.
        </p>

        <p>
          I will review your project requirements
          and get back to you within 24 hours
          with the next steps and a quote.
        </p>

        <p>
          Final pricing depends on your project
          requirements, video length and editing complexity.
        </p>

        <p>
          If you have additional references or footage,
          feel free to share them by replying to this email.
        </p>

        <br />

        <p>
          Best Regards,<br />
          <b>FrameCraft Studio</b><br />
          Professional Video Editing Services
        </p>

      </div>
    `,
  });
}
