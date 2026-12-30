import { after, NextRequest, NextResponse } from 'next/server';
import { check, code, email, fail, handler, limit, text, personName } from '@/lib/api';
import { sendBookingRequestEmail } from '@/lib/email/sendBookingRequestEmail';
import { getLang } from '@/lib/lang-server';
import { departments } from '@/lib/site';
import { admin, currentUser } from '@/lib/supabase/server';

const isDay = (d: unknown): d is string => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d);
const known = (d: unknown) => (Object.hasOwn(departments, String(d)) ? (String(d) as keyof typeof departments) : fail(400, 'Choisissez une séance.'));

/** Heures déjà prises d'une journée (heure de Yaoundé, UTC+1), sans aucune donnée personnelle. */
export const GET = handler(async (req: NextRequest) => {
  const q = req.nextUrl.searchParams, day = q.get('date'), start = new Date(`${isDay(day) ? day : ''}T00:00:00+01:00`);
  if (Number.isNaN(+start)) fail(400, 'Créneau invalide.');
  const rows = check(await admin().rpc('busy_slots', { p_department: known(q.get('department')), p_from: start.toISOString(), p_to: new Date(+start + 864e5).toISOString() })) as string[];
  return NextResponse.json({ busy: rows.map((d) => new Date(+new Date(d) + 36e5).toISOString().slice(11, 16)) }, { headers: { 'Cache-Control': 'no-store' } });
});

export const POST = handler(async (req: NextRequest) => {
  await limit(req, 'reservation');
  const b = await req.json(), department = known(b.department);
  if (!['en_ligne', 'presentiel'].includes(b.meeting_mode)) fail(400, 'Choisissez un format.');
  // Créneaux en heure de Yaoundé (UTC+1 toute l'année), du lundi au samedi.
  if (!isDay(b.date) || !/^(09|1[0-7]):00$/.test(b.time)) fail(400, 'Créneau invalide.');
  const at = new Date(`${b.date}T${b.time}:00+01:00`);
  if (Number.isNaN(+at) || +at < Date.now() || +at > Date.now() + 366 * 864e5 || at.getUTCDay() === 0) fail(400, 'Ce créneau n’est pas disponible.');
  const name = personName(b.name), to = email(b.email);
  const r = check(await admin().rpc('book_slot', { p_ref: code('RDV-LFD', 4), p_user: (await currentUser())?.id ?? null, p_name: name, p_email: to, p_phone: text(b.phone, 'téléphone', 30), p_department: department, p_mode: b.meeting_mode, p_at: at.toISOString(), p_notes: text(b.notes, 'notes', 2000, false) || null }));
  if (r.error) fail(409, r.error === 'limit' ? 'Vous avez déjà trois demandes en attente. Notre équipe va vous répondre.' : 'Ce créneau vient d’être pris. Choisissez-en un autre.');
  // Séance payante : l'email de confirmation part après le paiement.
  if (!Number(r.amount)) { const lang = await getLang(); after(() => sendBookingRequestEmail({ to, name, reference: r.reference_code, department, mode: b.meeting_mode, at, lang }).catch((e) => console.error('Accusé de réservation', r.reference_code, e))); }
  return NextResponse.json(r);
});
