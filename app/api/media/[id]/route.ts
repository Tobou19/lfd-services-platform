import { NextRequest, NextResponse } from 'next/server';
import { fail, handler, uuid } from '@/lib/api';
import { admin, asUser } from '@/lib/supabase/server';

/** La RLS décide de l'accès au nom du visiteur ; le lien signé expire après 2 h. */
export const GET = handler(async (req: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
  const { data: m } = await (await asUser()).from('media_vault').select('storage_path').eq('id', uuid((await params).id)).maybeSingle();
  if (!m) return fail(403, 'Accès réservé.');
  const { data } = await admin().storage.from('lfd-media-vault').createSignedUrl(m.storage_path, 7200);
  if (!data) return fail(404, 'Fichier indisponible.');
  return req.nextUrl.searchParams.has('json') ? NextResponse.json({ url: data.signedUrl }) : NextResponse.redirect(data.signedUrl);
});
