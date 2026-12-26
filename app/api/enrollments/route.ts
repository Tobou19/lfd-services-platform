import { NextRequest, NextResponse } from 'next/server';
import { check, fail, handler, uuid } from '@/lib/api';
import { admin, currentUser } from '@/lib/supabase/server';

/** Inscription aux cours gratuits ; les cours payants passent par /api/payments/initiate. */
export const POST = handler(async (req: NextRequest) => {
  const user = await currentUser(), db = admin(), course_id = uuid((await req.json()).course_id);
  if (!user) return fail(401, 'Connectez-vous pour vous inscrire.');
  const { data: c } = await db.from('academy_courses').select('price_xaf').eq('id', course_id).eq('is_published', true).maybeSingle();
  if (!c || Number(c.price_xaf) > 0) fail(403, 'Ce cours est payant.');
  check(await db.from('enrollments').upsert({ user_id: user.id, course_id }, { onConflict: 'user_id,course_id', ignoreDuplicates: true }));
  return NextResponse.json({ ok: true });
});
