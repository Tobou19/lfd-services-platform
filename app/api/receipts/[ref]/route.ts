import { NextRequest, NextResponse } from 'next/server';
import { check, fail, handler } from '@/lib/api';
import { generateAndStoreInvoicePdf } from '@/lib/pdf/generateInvoicePdf';
import { admin } from '@/lib/supabase/server';

/** Reçu PDF par lien signé temporaire ; régénéré s'il manque. */
export const GET = handler(async (_: NextRequest, { params }: { params: Promise<{ ref: string }> }) => {
  const { ref } = await params, db = admin();
  const t = check(await db.from('payment_transactions').select('source_id').eq('transaction_ref', ref).eq('source_type', 'invoice').eq('status', 'succeeded').maybeSingle());
  if (!t) return fail(404, 'Reçu introuvable.');
  const { data: i } = await db.from('invoices').select('pdf_url, invoice_number').eq('id', t.source_id).single();
  const path = i?.pdf_url ?? (await generateAndStoreInvoicePdf(t.source_id, ref)).path;
  const { data } = await db.storage.from('lfd-receipts').createSignedUrl(path, 300, { download: `recu-${i?.invoice_number}.pdf` });
  return data ? NextResponse.redirect(data.signedUrl) : fail(404, 'Reçu introuvable.');
});
