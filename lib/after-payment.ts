import 'server-only';
import { admin } from './supabase/server';
import { esc, sendEmail } from './email/send';
import { sendReceiptEmail } from './email/sendReceiptEmail';
import { sendEventTicketEmail } from './email/sendEventTicketEmail';
import { generateAndStoreInvoicePdf } from './pdf/generateInvoicePdf';
import { money } from './money';
import { departments, site } from './site';

type Settled = { source_type: string; source_id: string; amount: number; currency: string };

/** Reçus et emails. Le paiement est déjà acquis : un échec ici est journalisé, jamais renvoyé à la passerelle. */
export async function afterPayment(s: Settled, ref: string) {
  const db = admin();
  try {
    if (s.source_type === 'invoice') {
      const { bytes, invoice } = await generateAndStoreInvoicePdf(s.source_id, ref);
      await sendReceiptEmail({ to: invoice.client_email, clientName: invoice.client_name, invoiceNumber: invoice.invoice_number, amountPaid: money(s.amount, s.currency), transactionRef: ref, isFullyPaid: invoice.status === 'paid', pdf: bytes });
    } else if (s.source_type === 'event_ticket') {
      const { data: t } = await db.from('event_tickets').select('attendee_name, attendee_email, qr_ticket_code, event_id').eq('id', s.source_id).single();
      const { data: e } = await db.from('live_seminars_events').select('title, start_time, location_or_platform').eq('id', t!.event_id).single();
      await sendEventTicketEmail({ to: t!.attendee_email, attendeeName: t!.attendee_name, eventTitle: e!.title, eventDate: e!.start_time, location: e!.location_or_platform, qrTicketCode: t!.qr_ticket_code });
    } else if (s.source_type === 'order') {
      const { data: o } = await db.from('orders').select('*').eq('id', s.source_id).single();
      await sendEmail({ to: o!.customer_email, subject: `Commande ${o!.order_number} confirmée`, title: 'Commande confirmée', body: `<p>Bonjour ${esc(o!.customer_name)}, nous avons reçu votre paiement de <strong>${esc(money(s.amount, s.currency))}</strong> pour la commande <strong>${esc(o!.order_number)}</strong>.</p><p><a style="color:#D4AF37" href="${esc(site.url)}/paiement-confirme?ref=${esc(ref)}">Suivre la commande et télécharger les fichiers numériques</a></p>` });
    } else if (s.source_type === 'booking') {
      const { data: b } = await db.from('consultations_bookings').select('*').eq('id', s.source_id).single();
      await sendEmail({ to: b!.client_email, subject: `Réservation ${b!.reference_code} confirmée`, title: 'Réservation confirmée', body: `<p>Bonjour ${esc(b!.client_name)}, votre rendez-vous du <strong>${esc(new Date(b!.scheduled_at).toLocaleString('fr-FR', { timeZone: 'Africa/Douala', dateStyle: 'full', timeStyle: 'short' }))}</strong> (heure de Yaoundé) est confirmé.</p><p>${esc(departments[b!.department as keyof typeof departments].fr)}<br>${b!.meeting_mode === 'en_ligne' ? 'Visioconférence : le lien figurera dans votre espace membre.' : 'Au centre.'}<br>Référence : <strong>${esc(b!.reference_code)}</strong></p>` });
    }
  } catch (e) { console.error('Traitement après paiement', ref, e); }
}
