import QRCode from 'qrcode';
import { esc, sendEmail } from './send';
export async function sendEventTicketEmail(o: { to: string; attendeeName: string; eventTitle: string; eventDate: string; location: string; qrTicketCode: string }) {
  const png = await QRCode.toBuffer(o.qrTicketCode, { type: 'png', width: 260, margin: 2 });
  const when = new Date(o.eventDate).toLocaleString('fr-FR', { timeZone: 'Africa/Douala', dateStyle: 'full', timeStyle: 'short' });
  await sendEmail({
    to: o.to, subject: `Votre billet : ${o.eventTitle}`, title: 'Billet électronique',
    body: `<p>Bonjour <strong>${esc(o.attendeeName)}</strong>, voici votre billet pour <strong>${esc(o.eventTitle)}</strong>.</p><p>${esc(when)} (heure de Yaoundé)<br>${esc(o.location)}</p><div style="background:#fff;color:#000;padding:20px;text-align:center;max-width:260px"><img src="cid:ticket-qrcode" width="220" height="220" alt="QR code du billet"><p style="font-family:monospace;font-weight:bold">${esc(o.qrTicketCode)}</p></div>`,
    attachments: [{ filename: `billet-${o.qrTicketCode}.png`, content: png.toString('base64'), content_id: 'ticket-qrcode' }],
  });
}
