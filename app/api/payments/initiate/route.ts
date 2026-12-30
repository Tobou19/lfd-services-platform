import { NextRequest, NextResponse } from 'next/server';
import { check, code, fail, handler, limit, uuid } from '@/lib/api';
import { admin, currentUser } from '@/lib/supabase/server';
import { toStripeUnits } from '@/lib/webhook-verify';

const RETURN: Record<string, string> = { invoice: '/payer-facture', order: '/boutique', booking: '/reservation', course: '/academie', event_ticket: '/seminaires' };

/** Place ou stock retenu 60 min : paiement à lancer sous 25 min, session Stripe limitée à 31 min, donc pas de double vente. */
const expired = (created: string, message = 'Réservation expirée. Recommencez pour obtenir une nouvelle place.') => Date.now() - +new Date(created) > 25 * 60e3 && fail(409, message);

/** Le montant est toujours recalculé depuis la base : celui du navigateur ne sert que pour un acompte de facture. */
async function due(type: string, id: string, partial: unknown) {
  const db = admin();
  if (type === 'invoice') {
    const { data: i } = await db.from('invoices').select('*').eq('id', id).single();
    if (!i) return fail(404, 'Facture introuvable.');
    // Arrondi au centime : 1,20 - 1,00 donne sinon 0,19999999999999996 et le solde exact est refusé.
    const balance = Math.round((Number(i.total_amount) - Number(i.amount_paid)) * 100) / 100;
    if (['paid', 'cancelled'].includes(i.status) || balance <= 0) fail(409, 'Cette facture n’a plus de solde à régler.');
    const asked = partial == null || partial === '' ? balance : Number(partial), amount = Math.round(asked * 100) / 100;
    if (!(amount > 0) || amount > balance || (i.currency === 'XAF' && !Number.isInteger(asked))) fail(400, 'Montant invalide.');
    return { amount, currency: i.currency as string, email: i.client_email as string, user_id: i.client_id as string | null };
  }
  if (type === 'order') {
    const { data: o } = await db.from('orders').select('*').eq('id', id).eq('status', 'pending').single();
    if (o) expired(o.created_at, 'Commande expirée. Validez de nouveau votre panier.');
    return o ? { amount: Number(o.total_amount), currency: o.currency as string, email: o.customer_email as string, user_id: o.user_id as string | null } : fail(409, 'Commande introuvable ou déjà réglée.');
  }
  if (type === 'booking') {
    const { data: b } = await db.from('consultations_bookings').select('*').eq('id', id).eq('payment_status', 'pending').neq('booking_status', 'cancelled').single();
    if (b) expired(b.created_at);
    return b && Number(b.amount) > 0 ? { amount: Number(b.amount), currency: b.currency as string, email: b.client_email as string, user_id: b.client_id as string | null } : fail(409, 'Réservation introuvable ou sans paiement attendu.');
  }
  if (type === 'event_ticket') {
    const { data: t } = await db.from('event_tickets').select('*').eq('id', id).eq('payment_status', 'pending').single();
    if (t) expired(t.created_at);
    const { data: e } = t ? await db.from('live_seminars_events').select('ticket_price_xaf').eq('id', t.event_id).single() : { data: null };
    return t && e ? { amount: Number(e.ticket_price_xaf), currency: 'XAF', email: t.attendee_email as string, user_id: t.user_id as string | null } : fail(409, 'Billet introuvable ou déjà réglé.');
  }
  if (type === 'course') {
    const user = await currentUser();
    if (!user) return fail(401, 'Connectez-vous pour vous inscrire à un cours.');
    const { data: c } = await db.from('academy_courses').select('price_xaf').eq('id', id).eq('is_published', true).single();
    if (!c || !(Number(c.price_xaf) > 0)) return fail(404, 'Cours introuvable.');
    const { data: e } = await db.from('enrollments').select('id').eq('user_id', user.id).eq('course_id', id).maybeSingle();
    if (e) fail(409, 'Inscription déjà active.');
    return { amount: Number(c.price_xaf), currency: 'XAF', email: user.email!, user_id: user.id };
  }
  return fail(400, 'Type de paiement inconnu.');
}

export const POST = handler(async (req: NextRequest) => {
  await limit(req, 'paiement');
  const b = await req.json();
  const source_id = uuid(b.source_id), provider = String(b.provider);
  if (!['stripe_card', 'mtn_momo', 'orange_money'].includes(provider)) fail(400, 'Moyen de paiement non pris en charge.');
  const d = await due(String(b.source_type), source_id, b.amount);
  const momo = provider !== 'stripe_card';
  const phone = String(b.customer_phone ?? '').replace(/[^\d+]/g, '');
  // Sans secret de webhook, un paiement encaissé ne serait jamais validé : on refuse de le lancer.
  if (momo) {
    if (d.currency !== 'XAF') fail(400, 'Le Mobile Money n’accepte que les montants en XAF.');
    if (d.amount % 5) fail(400, 'Le Mobile Money exige un montant multiple de 5 XAF. Choisissez la carte ou ajustez le montant.');
    if (phone.length < 9) fail(400, 'Numéro Mobile Money obligatoire.');
    if (!process.env.CINETPAY_API_KEY || !process.env.CINETPAY_SITE_ID || !process.env.CINETPAY_SECRET_KEY) fail(503, 'Le paiement Mobile Money n’est pas encore activé.');
  } else if (!process.env.STRIPE_SECRET_KEY || !process.env.STRIPE_WEBHOOK_SECRET) fail(503, 'Le paiement par carte n’est pas encore activé.');

  const db = admin(), ref = code('LFD', 12), app = process.env.NEXT_PUBLIC_APP_URL || req.nextUrl.origin;
  const open = check(await db.rpc('open_payment', { p_tx: { transaction_ref: ref, user_id: d.user_id, source_type: b.source_type, source_id, provider, amount: d.amount, currency: d.currency } }));
  if (open.checkout_url) return NextResponse.json(open);
  if (open.transaction_ref) fail(409, 'Un paiement est déjà en cours d’ouverture. Patientez quelques secondes.');
  const back = `${app}/paiement-confirme?ref=${ref}`;
  let url: string | undefined, why: unknown;
  try {
    if (!momo) {
      const r = await fetch('https://api.stripe.com/v1/checkout/sessions', {
        method: 'POST', headers: { Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}` },
        body: new URLSearchParams({
          'payment_method_types[]': 'card', mode: 'payment', expires_at: String(Math.floor(Date.now() / 1000) + 31 * 60), customer_email: d.email, success_url: back, cancel_url: `${app}${RETURN[b.source_type]}?canceled=true`,
          'line_items[0][price_data][currency]': d.currency.toLowerCase(), 'line_items[0][price_data][product_data][name]': '(LFD)-Services',
          'line_items[0][price_data][unit_amount]': String(toStripeUnits(d.amount, d.currency)), 'line_items[0][quantity]': '1', 'metadata[transaction_ref]': ref,
        }),
      });
      const s = await r.json(); url = s.url; why = s.error?.message;
    } else {
      const r = await fetch('https://api-checkout.cinetpay.com/v2/payment', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          apikey: process.env.CINETPAY_API_KEY, site_id: process.env.CINETPAY_SITE_ID, transaction_id: ref, amount: d.amount, currency: 'XAF',
          description: 'Reglement LFD-Services', notify_url: `${app}/api/webhooks/payments`, return_url: back, channels: 'MOBILE_MONEY',
          customer_name: 'Client', customer_surname: 'LFD', customer_email: d.email, customer_phone_number: phone, customer_country: 'CM',
        }),
      });
      const s = await r.json(); if (s.code === '201') url = s.data?.payment_url; why = s.description ?? s.message;
    }
  } catch (e) { why = e; }
  if (!url) {
    console.error('Passerelle', provider, ref, why);
    await db.from('payment_transactions').update({ status: 'failed' }).eq('transaction_ref', ref);
    fail(502, 'La passerelle de paiement a refusé la demande. Réessayez ou choisissez un autre moyen.');
  }
  await db.from('payment_transactions').update({ checkout_url: url }).eq('transaction_ref', ref);
  return NextResponse.json({ transaction_ref: ref, checkout_url: url });
});
