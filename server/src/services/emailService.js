import { transporter, emailReady } from '../config/email.js'
import { enquiryAdminMail, applicationAdminMail, applicationAckMail, statusMail } from '../templates/emails.js'
// Fire-and-forget: a mail failure is logged (no personal data) and never fails or repeats a submission.
async function send(to, { subject, html }) {
  if (!emailReady || !to) return console.warn('Email skipped (not configured):', subject.split(' ')[0])
  try { await transporter.sendMail({ from: `"Novacrest Developers" <${process.env.EMAIL_USER}>`, to, subject, html }) } catch (e) { console.error('Email failed:', e.message) }
}
const admin = () => process.env.ADMIN_EMAIL || process.env.EMAIL_USER
export const notifyEnquiry = e => send(admin(), enquiryAdminMail(e))
export const notifyApplication = a => { send(admin(), applicationAdminMail(a)); send(a.email, applicationAckMail(a)) }
export const notifyStatus = a => send(a.email, statusMail(a))
