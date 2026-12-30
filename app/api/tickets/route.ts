import { NextRequest, NextResponse } from 'next/server';
import { check, code, email, fail, handler, limit, personName, uuid } from '@/lib/api';
import { afterPayment } from '@/lib/after-payment';
import { admin, currentUser } from '@/lib/supabase/server';

export const POST = handler(async (req: NextRequest) => {
  await limit(req, 'billet');
  const b = await req.json(), qr = code('TKT-LFD', 6);
  const r = check(await admin().rpc('register_ticket', { p_event: uuid(b.event_id), p_user: (await currentUser())?.id ?? null, p_name: personName(b.name), p_email: email(b.email), p_code: qr }));
  if (r.error) fail(409, r.error === 'full' ? 'Cet événement est complet.' : r.error === 'already' ? 'Un billet a déjà été émis pour cet email.' : 'Les inscriptions sont closes.');
  const free = Number(r.amount) === 0;
  if (free) await afterPayment({ source_type: 'event_ticket', source_id: r.id, amount: 0, currency: 'XAF' }, qr);
  return NextResponse.json({ id: r.id, reference_code: qr, amount: r.amount, currency: 'XAF' });
});
