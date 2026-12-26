// Usage : PAYMENT_WEBHOOK_SECRET=… node scripts/test-webhook.mjs <UUID_FACTURE> [montant] [devise]
// Écrit un vrai règlement dans la base visée : à lancer sur une facture de test uniquement.
import crypto from 'node:crypto';

const url = process.env.WEBHOOK_TEST_URL || 'http://localhost:3000/api/webhooks/payments';
const secret = process.env.PAYMENT_WEBHOOK_SECRET, [invoice, amount = '5000', currency = 'XAF'] = process.argv.slice(2);
if (!invoice || !secret) { console.error('Usage : PAYMENT_WEBHOOK_SECRET=… node scripts/test-webhook.mjs <UUID_FACTURE> [montant] [devise]'); process.exit(1); }

const body = JSON.stringify({ transaction_ref: `TEST-LFD-${Date.now()}`, status: 'succeeded', amount: Number(amount), currency, provider: 'bank_transfer', source_type: 'invoice', source_id: invoice, user_id: null });
const sig = crypto.createHmac('sha256', secret).update(body).digest('hex');
const send = async (s) => { const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-webhook-signature': s }, body }); return { status: r.status, json: await r.json() }; };

let ok = true;
const expect = (label, pass, got) => { ok &&= pass; console.log(`${pass ? 'OK   ' : 'ÉCHEC'} ${label}`, JSON.stringify(got)); };
let r = await send('invalid'); expect('signature invalide refusée (401)', r.status === 401, r);
r = await send(sig); expect('paiement valide accepté (200)', r.status === 200 && r.json.success === true, r);
r = await send(sig); expect('doublon ignoré (200, idempotent)', r.status === 200 && /idempotent/.test(r.json.message ?? ''), r);
process.exit(ok ? 0 : 1);
