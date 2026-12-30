import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import ts from 'typescript';
import { localError } from '../lib/errors-en.ts';
import * as verify from '../lib/webhook-verify.ts';

// Vrais gestionnaires et vrai lib/api.ts, avec base et passerelles simulées : aucun réseau, aucun paiement.
const file = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const ID = '00000000-0000-4000-8000-000000000001';
function load(path, modules, globals = {}) {
  const { outputText } = ts.transpileModule(file(path), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } });
  const exports = {};
  new vm.Script(outputText, { filename: path }).runInNewContext({
    exports, URLSearchParams, console: { error() {} }, require: key => { assert.ok(Object.hasOwn(modules, key), key); return modules[key]; }, ...globals,
  });
  return exports;
}
const next = { NextResponse: Response, after: fn => fn() };
const api = load('lib/api.ts', {
  'server-only': {}, 'node:crypto': { __esModule: true, default: crypto }, 'next/server': next, './supabase/server': { dbReady: () => true },
});

async function payInvoice(invoice, amount) {
  const inserted = [];
  const query = { select: () => query, eq: () => query, single: async () => ({ data: invoice }), update: () => query };
  const { POST } = load('app/api/payments/initiate/route.ts', {
    'next/server': next, '@/lib/api': { ...api, limit: async () => {} }, '@/lib/webhook-verify': verify,
    '@/lib/supabase/server': { admin: () => ({ from: () => query, rpc: async (name, {p_tx}) => { assert.equal(name, 'open_payment'); inserted.push(p_tx); return {data: {}}; } }), currentUser: async () => null },
  }, {
    process: { env: { STRIPE_SECRET_KEY: 'x', STRIPE_WEBHOOK_SECRET: 'x', NEXT_PUBLIC_APP_URL: 'https://example.invalid' } },
    fetch: async () => Response.json({ url: 'https://example.invalid/pay' }),
  });
  const r = await POST({ json: async () => ({ source_type: 'invoice', source_id: ID, provider: 'stripe_card', amount }) });
  return { status: r.status, amounts: inserted.map(x => x.amount) };
}

test('Facture : le solde exact au centime est accepté, un montant nul après arrondi est refusé', async () => {
  const usd = { total_amount: '1.20', amount_paid: '1.00', currency: 'USD', status: 'partial', client_email: 'demo@example.invalid' };
  assert.deepEqual(await payInvoice(usd, '0.2'), { status: 200, amounts: [0.2] });
  assert.deepEqual(await payInvoice(usd, undefined), { status: 200, amounts: [0.2] });
  for (const amount of ['0.001', '0.21', '-1', 'abc']) assert.deepEqual(await payInvoice(usd, amount), { status: 400, amounts: [] }, amount);
  const xaf = { ...usd, total_amount: '1000', amount_paid: '0', currency: 'XAF' };
  assert.deepEqual(await payInvoice(xaf, '100.4'), { status: 400, amounts: [] });
});

test('CinetPay : une vérification illisible ou incomplète n’est ni acquittée ni réglée', async () => {
  const secret = 'fixture', site = '42', ref = 'LFD-demo';
  const send = async reply => {
    const rpc = [];
    const { POST } = load('app/api/webhooks/payments/route.ts', {
      'next/server': next, '@/lib/api': { ...api, limit: async () => {} }, '@/lib/webhook-verify': verify, '@/lib/after-payment': { afterPayment() {} },
      '@/lib/supabase/server': { admin: () => ({ rpc: async (name, args) => { rpc.push(args); return { data: { result: 'settled' }, error: null }; } }) },
    }, { process: { env: { CINETPAY_API_KEY: secret, CINETPAY_SITE_ID: site, CINETPAY_SECRET_KEY: secret } }, fetch: async () => reply });
    const body = new URLSearchParams({ cpm_site_id: site, cpm_trans_id: ref, cpm_amount: '500', cpm_currency: 'XAF' }).toString();
    const r = await POST({ text: async () => body, headers: new Headers({ 'x-token': verify.hmac(secret, site + ref + '500XAF') }) });
    return [r.status, rpc.length];
  };
  assert.deepEqual(await send(new Response('<html>panne</html>')), [502, 0]);
  assert.deepEqual(await send(Response.json({ code: '500' })), [502, 0]);
  assert.deepEqual(await send(Response.json({ data: { status: 'ACCEPTED', currency: 'XAF' } })), [502, 0]);
  assert.deepEqual(await send(Response.json({ data: { status: 'PENDING' } })), [200, 0]);
  assert.deepEqual(await send(Response.json({ data: { status: 'ACCEPTED', amount: '500', currency: 'XAF' } })), [200, 1]);
});

test('Statut de paiement : une panne de base n’est pas « introuvable »', async () => {
  const status = async result => {
    const query = { select: () => query, eq: () => query, maybeSingle: async () => result };
    const { GET } = load('app/api/payments/status/route.ts', {
      'next/server': next, '@/lib/api': { ...api, limit: async () => {} }, '@/lib/supabase/server': { admin: () => ({ from: () => query }) },
    });
    return (await GET({ nextUrl: new URL('https://example.invalid/?ref=x') })).status;
  };
  assert.equal(await status({ data: null, error: { message: 'panne' } }), 500);
  assert.equal(await status({ data: null, error: null }), 404);
  assert.equal(await status({ data: { status: 'initiated', source_type: 'order' }, error: null }), 200);
});

test('Erreurs : traduction anglaise complète, français inchangé', () => {
  assert.equal(localError('Champ trop long : nom.', 'en'), 'Field too long: name.');
  assert.equal(localError('Champ obligatoire : adresse de livraison.', 'en'), 'Required field: delivery address.');
  assert.equal(localError('Stock insuffisant : Tisane.', 'en'), 'Insufficient stock: Tisane.');
  assert.equal(localError('Champ trop long : nom.', 'fr'), 'Champ trop long : nom.');
  // Messages fixes des routes de commande et de paiement ; ceux qui contiennent « / » sont déjà bilingues.
  for (const path of ['orders', 'payments/initiate', 'payments/status', 'messages', 'invoices/lookup', 'downloads']) {
    for (const [, message] of file(`app/api/${path}/route.ts`).matchAll(/(?:fail\(\d+, |\[\d+, )'([^']+)'/g)) {
      if (!message.includes(' / ')) assert.notEqual(localError(message, 'en'), message, `${path} : ${message}`);
    }
  }
});

test('Accessibilité : contrats présents dans le code (sans navigateur)', () => {
  assert.match(file('components/sections.tsx'), /Arrêter le défilement', 'Pause scrolling'/);
  assert.match(file('app/globals.css'), /\.marquee-zone:has\(input:checked\) \.marquee/);
  assert.match(file('app/error.tsx'), /Une erreur est survenue\.', 'Something went wrong\.'/);
  assert.match(file('app/espace-membre/page.tsx'), /<h1/);
  assert.match(file('app/admin/page.tsx'), /lang="fr"/);
  for (const name of ['AuthForm', 'BookingFlow', 'TicketForm', 'forms']) assert.doesNotMatch(file(`components/${name}.tsx`), /<Alert ok>/, name);
});
