import { NextRequest, NextResponse } from 'next/server';
import { check, email, fail, handler, limit, text, personName } from '@/lib/api';
import { admin } from '@/lib/supabase/server';

export const POST = handler(async (req: NextRequest) => {
  await limit(req, 'message');
  const b = await req.json(), db = admin();
  if (b.website) return NextResponse.json({ ok: true }); // champ piège rempli par un robot
  if (b.kind === 'newsletter') {
    check(await db.from('newsletter_subscribers').upsert({ email: email(b.email), lang: b.lang === 'en' ? 'en' : 'fr' }, { onConflict: 'email' }));
  } else {
    if (!['contact', 'service', 'carriere'].includes(b.kind)) fail(400, 'Formulaire inconnu.');
    check(await db.from('site_messages').insert({ kind: b.kind, full_name: personName(b.name), email: email(b.email), phone: text(b.phone, 'téléphone', 30, false) || null, company_name: text(b.company, 'entreprise', 200, false) || null, subject: text(b.subject, 'objet', 200, false) || null, message: text(b.message, 'message', 5000) }));
  }
  return NextResponse.json({ ok: true });
});
