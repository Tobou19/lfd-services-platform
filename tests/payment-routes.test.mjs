import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import ts from 'typescript';
import * as verify from '../lib/webhook-verify.ts';

// Exécute les vrais gestionnaires dans un contexte sans réseau ni variables de production.
function compile(route) {
  const source = readFileSync(new URL('../app/api/' + route + '/route.ts', import.meta.url), 'utf8');
  const { outputText } = ts.transpileModule(source, { compilerOptions: {
    module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022,
  } });
  return new vm.Script(outputText, { filename: route });
}
const initiate = compile('payments/initiate');
const webhook = compile('webhooks/payments');
const ref = 'LFD-demo';
const secret = 'fixture';
const site = '42';

function fixture(provider, accepted = true) {
  const stripe = provider === 'stripe_card';
  const amount = stripe ? 19.99 : 500;
  const currency = stripe ? 'USD' : 'XAF';
  const state = { transactions: [], effects: [], updates: [], rpc: [], requests: [] };
  const db = {
    from(table) {
      const query = {
        select() { assert.equal(table, 'orders'); return query; },
        eq() { return query; },
        single: () => ({ data: { total_amount: amount, currency, customer_email: 'demo@example.invalid', created_at: new Date().toISOString() } }),
        update(row) { assert.equal(table, 'payment_transactions'); if (!row.checkout_url) state.updates.push(row); return query; },
      };
      return query;
    },
    rpc(name, args) {
      if (name === 'open_payment') { state.transactions.push(args.p_tx); return { data: {} }; }
      assert.equal(name, 'settle_payment');
      assert.equal(args.p_amount, amount);
      assert.equal(args.p_currency.toUpperCase(), currency);
      assert.equal(args.p_ref, ref);
      state.rpc.push(args);
      return { data: { result: state.rpc.length === 1 ? 'settled' : 'duplicate' } };
    },
  };
  const modules = {
    'next/server': { NextResponse: Response, after: fn => fn() },
    '@/lib/api': {
      check: result => result.data, code: () => ref, uuid: id => id, limit: () => {},
      fail: status => { throw Error(String(status)); },
      handler: fn => fn,
    },
    '@/lib/after-payment': { afterPayment: (_, id) => state.effects.push(id) },
    '@/lib/supabase/server': { admin: () => db },
    '@/lib/webhook-verify': verify,
  };
  function route(script) {
    const exports = {};
    script.runInNewContext({
      exports, URLSearchParams, require: key => { assert.ok(Object.hasOwn(modules, key)); return modules[key]; },
      process: { env: { STRIPE_SECRET_KEY: secret, STRIPE_WEBHOOK_SECRET: secret,
        CINETPAY_API_KEY: secret, CINETPAY_SITE_ID: site, CINETPAY_SECRET_KEY: secret,
        NEXT_PUBLIC_APP_URL: 'https://example.invalid' } },
      fetch: async (url, options) => {
        state.requests.push({ url, options });
        if (url === 'https://api.stripe.com/v1/checkout/sessions') return Response.json({ url: 'https://example.invalid/pay' });
        if (url === 'https://api-checkout.cinetpay.com/v2/payment') return Response.json({ code: '201', data: {payment_url:'https://example.invalid/pay'} });
        assert.equal(url, 'https://api-checkout.cinetpay.com/v2/payment/check');
        assert.equal(JSON.parse(options.body).transaction_id, ref);
        return Response.json({data: { status: accepted ? 'ACCEPTED' : 'REFUSED', amount: String(amount), currency }});
      },
    });
    return exports.POST;
  }
  const start = route(initiate);
  const notify = route(webhook);
  const body = stripe ? JSON.stringify({
    type: accepted ? 'checkout.session.completed' : 'checkout.session.expired',
    data: { object: { metadata: { transaction_ref: ref }, payment_status: accepted ? 'paid' : 'unpaid',
      currency:'usd', amount_total:1999 } },
  }) : new URLSearchParams({cpm_site_id: site, cpm_trans_id: ref, cpm_amount: '500', cpm_currency: 'XAF'}).toString();
  const t = Math.floor(Date.now() / 1000);
  const headers = new Headers(stripe
    ? {'stripe-signature': 't=' + t + ',v1=' + verify.hmac(secret, t + '.' + body)}
    : {'x-token': verify.hmac(secret, site + ref + '500XAF')});
  return {
    state,
    start: async () => (await start({ json: async () => ({ provider, source_type:'order',
      source_id:'00000000-0000-0000-0000-000000000001', customer_phone:'000000000' }) })).json(),
    notify: async () => (await notify({ text: async () => body, headers })).json(),
  };
}

for (const provider of ['stripe_card', 'mtn_momo', 'orange_money']) {
  test(provider + ' : initiation, confirmation et seconde notification déjà réglée', async () => {
    const { start, notify, state } = fixture(provider);
    assert.equal((await start()).checkout_url, 'https://example.invalid/pay');
    assert.equal(state.transactions[0].provider, provider);
    const {url, options} = state.requests[0];
    if (provider === 'stripe_card') {
      assert.equal(url, 'https://api.stripe.com/v1/checkout/sessions');
      assert.equal(options.body.get('line_items[0][price_data][unit_amount]'), '1999');
      assert.equal(options.body.get('metadata[transaction_ref]'), ref);
    } else {
      assert.equal(url, 'https://api-checkout.cinetpay.com/v2/payment');
      assert.equal(JSON.parse(options.body).amount, 500);
      assert.equal(JSON.parse(options.body).transaction_id, ref);
    }
    assert.equal((await notify()).success, true);
    assert.match((await notify()).message, /idempotent/);
    assert.equal(state.rpc.length, 2);
    assert.deepEqual(state.effects, [ref]);
    assert.equal(state.updates.length, 0);
  });
  test(provider + (provider === 'stripe_card' ? ' : session expirée' : ' : paiement refusé'), async () => {
    const { start, notify, state } = fixture(provider, false);
    await start();
    assert.equal((await notify()).status, 'failed');
    assert.equal(state.updates[0].status, 'failed');
    assert.equal(state.rpc.length, 0);
    assert.deepEqual(state.effects, []);
  });
}
