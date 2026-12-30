import { after, NextRequest, NextResponse } from 'next/server';
import { check, fail, handler } from '@/lib/api';
import { afterPayment } from '@/lib/after-payment';
import { admin } from '@/lib/supabase/server';
import { fromStripeUnits, verifyCinetpay, verifyGeneric, verifyStripe } from '@/lib/webhook-verify';

type Event = { ref: string; status: string; amount: number; currency: string; payload: unknown };

/** CinetPay : la notification n'est qu'un signal, l'état réel vient de l'API de vérification. */
async function cinetpay(raw: string, token: string | null): Promise<Event | null> {
  const form = new URLSearchParams(raw);
  if (!verifyCinetpay(form, token, process.env.CINETPAY_SECRET_KEY || '')) fail(401, 'Signature webhook invalide');
  const ref = form.get('cpm_trans_id') ?? '';
  const r = await fetch('https://api-checkout.cinetpay.com/v2/payment/check', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ apikey: process.env.CINETPAY_API_KEY, site_id: process.env.CINETPAY_SITE_ID, transaction_id: ref }),
  });
  // Réponse illisible ou sans état : ne pas acquitter, pour laisser la passerelle notifier de nouveau.
  const s = await r.json().catch(() => null);
  const st = s?.data?.status;
  if (!st) fail(502, 'Vérification CinetPay indisponible');
  if (st !== 'ACCEPTED' && st !== 'REFUSED') return null;
  return { ref, status: st === 'ACCEPTED' ? 'succeeded' : 'failed', amount: Number(s.data.amount), currency: s.data.currency, payload: s };
}

function stripe(raw: string, header: string): Event | null {
  if (!verifyStripe(raw, header, process.env.STRIPE_WEBHOOK_SECRET || '')) fail(401, 'Signature webhook invalide');
  const e = JSON.parse(raw), o = e.data?.object;
  if (!o?.metadata?.transaction_ref) return null;
  const paid = ['checkout.session.completed', 'checkout.session.async_payment_succeeded'].includes(e.type) && o.payment_status === 'paid';
  if (!paid && e.type !== 'checkout.session.expired') return null;
  return { ref: o.metadata.transaction_ref, status: paid ? 'succeeded' : 'failed', amount: fromStripeUnits(o.amount_total, o.currency), currency: o.currency, payload: e };
}

/** Événement interne signé : crée la transaction si elle n'existe pas (virement, script de test). */
async function generic(raw: string, sig: string | null): Promise<Event> {
  if (!verifyGeneric(raw, sig, process.env.PAYMENT_WEBHOOK_SECRET || '')) fail(401, 'Signature webhook invalide');
  const p = JSON.parse(raw);
  if (!p.transaction_ref || !p.source_type || !p.source_id) fail(400, 'Payload incomplet');
  check(await admin().from('payment_transactions').upsert(
    { transaction_ref: p.transaction_ref, user_id: p.user_id || null, source_type: p.source_type, source_id: p.source_id, provider: p.provider, amount: p.amount, currency: p.currency || 'XAF' },
    { onConflict: 'transaction_ref', ignoreDuplicates: true }));
  return { ref: p.transaction_ref, status: p.status, amount: Number(p.amount), currency: p.currency || 'XAF', payload: p };
}

export const POST = handler(async (req: NextRequest) => {
  const raw = await req.text(), h = req.headers, stripeSig = h.get('stripe-signature');
  const ev = stripeSig ? stripe(raw, stripeSig)
    : h.get('x-token') || raw.includes('cpm_trans_id=') ? await cinetpay(raw, h.get('x-token'))
    : await generic(raw, h.get('x-webhook-signature'));
  if (!ev) return NextResponse.json({ received: true });

  const db = admin();
  if (ev.status !== 'succeeded') {
    if (ev.status === 'failed') check(await db.from('payment_transactions').update({ status: 'failed', raw_webhook_payload: ev.payload }).eq('transaction_ref', ev.ref).eq('status', 'initiated'));
    return NextResponse.json({ received: true, status: ev.status });
  }
  // NaN deviendrait NULL en JSON et contournerait la comparaison de montant en base.
  if (!Number.isFinite(ev.amount) || !ev.currency) fail(502, 'Montant ou devise absents');
  const r = check(await db.rpc('settle_payment', { p_ref: ev.ref, p_amount: ev.amount, p_currency: ev.currency, p_payload: ev.payload }));
  if (r.result === 'duplicate') return NextResponse.json({ message: 'Transaction déjà traitée (idempotent)' });
  if (r.result === 'unknown') fail(404, 'Transaction inconnue');
  if (r.result === 'mismatch') { console.error('Montant ou devise inattendus', ev.ref); return NextResponse.json({ received: true, status: 'mismatch' }); }
  after(() => afterPayment(r, ev.ref));
  return NextResponse.json({ success: true, transaction_ref: ev.ref });
});
// CinetPay teste l'URL en GET avant de notifier.
export const GET = () => NextResponse.json({ ok: true });
