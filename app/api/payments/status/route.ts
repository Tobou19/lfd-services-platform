import { NextRequest, NextResponse } from 'next/server';
import { fail, handler } from '@/lib/api';
import { admin } from '@/lib/supabase/server';

/** La référence (96 bits aléatoires) sert de clé d'accès : pas de compte requis. */
export const GET = handler(async (req: NextRequest) => {
  const ref = req.nextUrl.searchParams.get('ref') ?? '', db = admin();
  const { data: t } = await db.from('payment_transactions').select('status, amount, currency, source_type, source_id').eq('transaction_ref', ref).maybeSingle();
  if (!t) return fail(404, 'Transaction introuvable.');
  let downloads: { id: string; title: string }[] = [];
  if (t.status === 'succeeded' && t.source_type === 'order') {
    const { data } = await db.from('order_items').select('product_id, products(title, digital_file_url)').eq('order_id', t.source_id);
    downloads = (data ?? []).flatMap((i) => { const p = i.products as unknown as { title: string; digital_file_url: string | null }; return p?.digital_file_url ? [{ id: i.product_id, title: p.title }] : []; });
  }
  return NextResponse.json({ status: t.status, amount: t.amount, currency: t.currency, source_type: t.source_type, downloads });
});
