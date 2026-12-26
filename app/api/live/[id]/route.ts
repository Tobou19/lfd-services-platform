import { NextRequest, NextResponse } from 'next/server';
import { fail, handler, uuid } from '@/lib/api';
import { admin, asUser, currentUser } from '@/lib/supabase/server';

/** Lien de la salle : billet payé, membre VIP ou personnel. */
export const GET = handler(async (_: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
  const id = uuid((await params).id), user = await currentUser();
  if (!user) return fail(401, 'Connexion requise.');
  const db = await asUser();
  const { data: p } = await db.from('profiles').select('role').eq('id', user.id).single();
  if (!['vip_member', 'staff', 'admin'].includes(p?.role)) {
    const { data: t } = await db.from('event_tickets').select('id').eq('event_id', id).eq('payment_status', 'paid').limit(1);
    if (!t?.length) fail(403, 'Un billet valide est requis.');
  }
  const { data: e } = await admin().from('live_seminars_events').select('stream_room_id').eq('id', id).single();
  if (!e?.stream_room_id || !/^https:\/\//.test(e.stream_room_id)) return fail(404, 'La salle n’est pas encore ouverte.');
  return NextResponse.json({ url: e.stream_room_id });
});
