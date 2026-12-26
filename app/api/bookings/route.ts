import { NextRequest, NextResponse } from 'next/server';
import { check, code, email, fail, handler, text } from '@/lib/api';
import { admin, currentUser } from '@/lib/supabase/server';

export const POST = handler(async (req: NextRequest) => {
  const b = await req.json(), db = admin();
  const { data: rate } = await db.from('booking_rates').select('*').eq('department', String(b.department)).maybeSingle();
  if (!rate) return fail(400, 'Choisissez une séance.');
  if (!['en_ligne', 'presentiel'].includes(b.meeting_mode)) fail(400, 'Choisissez un format.');
  // Créneaux en heure de Yaoundé (UTC+1 toute l'année), du lundi au samedi.
  if (!/^\d{4}-\d{2}-\d{2}$/.test(b.date) || !/^(09|1[0-7]):00$/.test(b.time)) fail(400, 'Créneau invalide.');
  const at = new Date(`${b.date}T${b.time}:00+01:00`);
  if (Number.isNaN(+at) || +at < Date.now() || at.getUTCDay() === 0) fail(400, 'Ce créneau n’est pas disponible.');
  const busy = check(await db.from('consultations_bookings').select('booking_status, created_at').eq('department', b.department).eq('scheduled_at', at.toISOString()).neq('booking_status', 'cancelled'));
  if (busy!.some((x) => x.booking_status !== 'pending' || Date.now() - +new Date(x.created_at) < 36e5)) fail(409, 'Ce créneau vient d’être pris. Choisissez-en un autre.');
  const row = check(await db.from('consultations_bookings').insert({
    reference_code: code('RDV-LFD', 4), client_id: (await currentUser())?.id ?? null, client_name: text(b.name, 'nom'), client_email: email(b.email), client_phone: text(b.phone, 'téléphone', 30),
    department: b.department, meeting_mode: b.meeting_mode, scheduled_at: at.toISOString(), duration_minutes: rate.duration_minutes, amount: rate.amount_xaf, notes: text(b.notes, 'notes', 2000, false) || null,
  }).select('id, reference_code, amount, currency').single());
  return NextResponse.json(row);
});
