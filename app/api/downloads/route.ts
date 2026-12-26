import { NextRequest, NextResponse } from 'next/server';
import { fail, handler, uuid } from '@/lib/api';
import { admin } from '@/lib/supabase/server';

export const GET = handler(async (req: NextRequest) => {
  const q = req.nextUrl.searchParams, db = admin(), product = uuid(q.get('product'));
  const { data: t } = await db.from('payment_transactions').select('source_id').eq('transaction_ref', q.get('ref') ?? '').eq('source_type', 'order').eq('status', 'succeeded').maybeSingle();
  const { data: i } = t ? await db.from('order_items').select('id').eq('order_id', t.source_id).eq('product_id', product).limit(1).maybeSingle() : { data: null };
  if (!i) return fail(404, 'Téléchargement introuvable.');
  const { data: p } = await db.from('products').select('digital_file_url').eq('id', product).single();
  const { data } = await db.storage.from('lfd-media-vault').createSignedUrl(p?.digital_file_url ?? '', 300, { download: true });
  return data ? NextResponse.redirect(data.signedUrl) : fail(404, 'Fichier indisponible.');
});
