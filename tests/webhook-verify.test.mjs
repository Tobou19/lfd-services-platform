import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import test from 'node:test';
import { fromStripeUnits, toStripeUnits, verifyCinetpay, verifyGeneric, verifyStripe } from '../lib/webhook-verify.ts';
const h = (s, d) => crypto.createHmac('sha256', s).update(d).digest('hex');

test('Stripe : signature valide, falsifiée, expirée', () => {
  const now = 1_800_000_000_000, t = now / 1000, sig = `t=${t},v1=${h('s', `${t}.{}`)}`;
  assert.ok(verifyStripe('{}', sig, 's', now));
  assert.ok(!verifyStripe('{"a":1}', sig, 's', now));
  assert.ok(!verifyStripe('{}', sig, 's', now + 301_000));
  assert.ok(!verifyStripe('{}', null, 's', now));
  assert.ok(!verifyStripe('{}', sig, '', now));
});
test('CinetPay : un champ modifié invalide le jeton', () => {
  const f = new URLSearchParams({ cpm_site_id: '1', cpm_trans_id: 'R', cpm_amount: '500' }), tok = h('s', '1R500');
  assert.ok(verifyCinetpay(f, tok, 's'));
  f.set('cpm_amount', '5'); assert.ok(!verifyCinetpay(f, tok, 's'));
});
test('Signature interne', () => { assert.ok(verifyGeneric('x', h('s', 'x'), 's')); assert.ok(!verifyGeneric('x', 'invalid', 's')); assert.ok(!verifyGeneric('x', h('', 'x'), '')); });
test('XAF sans décimale chez Stripe', () => {
  assert.equal(toStripeUnits(5000, 'XAF'), 5000); assert.equal(toStripeUnits(19.99, 'USD'), 1999);
  assert.equal(fromStripeUnits(5000, 'xaf'), 5000); assert.equal(fromStripeUnits(1999, 'eur'), 19.99);
});
