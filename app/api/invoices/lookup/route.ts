import { NextRequest, NextResponse } from 'next/server';
import { check, limit, email, fail, handler, text } from '@/lib/api';
import { admin } from '@/lib/supabase/server';

export const POST = handler(async (req: NextRequest) => {
  await limit(req, 'facture', 20);
  const b = await req.json(), db = admin(), mail = email(b.email);
  const i = check(await db.from('invoices').select('id, invoice_number, client_name, client_email, description, items, subtotal, tax_amount, total_amount, amount_paid, currency, status, due_date').eq('invoice_number', text(b.invoice_number, 'numéro de facture', 40).toUpperCase()).maybeSingle());
  // Même réponse si le numéro ou l'email est faux, pour ne pas révéler les factures existantes.
  if (!i || i.client_email.toLowerCase() !== mail) return fail(404, 'Aucune facture ne correspond à ce numéro et à cet email.');
  const { data: t } = await db.from('payment_transactions').select('transaction_ref').eq('source_type', 'invoice').eq('source_id', i.id).eq('status', 'succeeded').order('created_at', { ascending: false }).limit(1).maybeSingle();
  return NextResponse.json({ invoice: i, receipt_ref: t?.transaction_ref ?? null });
});
