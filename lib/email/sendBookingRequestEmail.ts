import { departments } from '../site';
import type { Lang } from '../i18n';
import { esc, sendEmail } from './send';
/** Accusé de réception d'une demande sur devis, dans la langue du visiteur. */
export function sendBookingRequestEmail(o: { to: string; name: string; reference: string; department: keyof typeof departments; mode: string; at: Date; lang: Lang }) {
  const t = (fr: string, en: string) => (o.lang === 'en' ? en : fr);
  const when = o.at.toLocaleString(t('fr-FR', 'en-GB'), { timeZone: 'Africa/Douala', dateStyle: 'full', timeStyle: 'short' });
  return sendEmail({
    to: o.to, subject: t(`Demande de rendez-vous ${o.reference}`, `Appointment request ${o.reference}`), title: t('Demande bien reçue', 'Request received'),
    body: `<p>${t('Bonjour', 'Hello')} <strong>${esc(o.name)}</strong>,</p><p>${esc(departments[o.department][o.lang])}<br>${esc(when)} (${t('heure de Yaoundé', 'Yaoundé time')})<br>${o.mode === 'en_ligne' ? t('Visioconférence', 'Video call') : t('Au centre', 'At the centre')}<br>${t('Référence', 'Reference')} : <strong>${esc(o.reference)}</strong></p><p>${t('Notre équipe vous écrira pour confirmer le rendez-vous et le tarif.', 'Our team will write to you to confirm the appointment and the price.')}</p>`,
  });
}
