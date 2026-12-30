import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { readFileSync } from 'node:fs';
import test, { after, before, beforeEach, describe } from 'node:test';
import vm from 'node:vm';
import { PGlite } from '@electric-sql/pglite';
import ts from 'typescript';
import { isCurrency, productPrice } from '../lib/money.ts';
import * as validation from '../lib/order-validation.mjs';

// PGlite est mono-connexion : les verrous et la concurrence réelle entre clients ne sont pas testés ici.
const file = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');

describe('lfd_reserve_order (PGlite)', () => {
  let db, n = 0;
  const rows = async (s, params) => (await db.query(s, params)).rows;
  const product = async ({ xaf = 1000, usd = 2, stock = 10, digital = false, active = true, title = 'Article' } = {}) => {
    const key = 'p' + ++n;
    return (await rows(`insert into products(sku,title,slug,category,price_xaf,price_usd,stock_quantity,is_digital,is_active)
      values($1,$2,$1,'plantes',$3,$4,$5,$6,$7) returning id`, [key, title, xaf, usd, stock, digital, active]))[0].id;
  };
  const line = (product_id, quantity = 1) => ({ product_id, quantity });
  const place = async (items, { email = 'a@example.invalid', currency = 'XAF', name = 'Client', phone = '000', address = 'Douala', previous = null } = {}) =>
    (await rows('select public.lfd_reserve_order($1,null,$2,$3,$4,$5,$6,$7::text::jsonb,$8) as r',
      ['CMD-' + ++n, name, email, phone, address, currency, JSON.stringify(items), previous]))[0].r;
  const age = (id, minutes) => db.query('update orders set created_at = now() - make_interval(mins => $2) where id = $1', [id, minutes]);
  const counts = async () => (await rows('select (select count(*)::int from orders) as orders, (select count(*)::int from order_items) as items'))[0];
  const stock = async id => (await rows('select stock_quantity from products where id = $1', [id]))[0].stock_quantity;

  before(async () => {
    db = new PGlite();
    await db.exec(`
      create role authenticated; create role anon; create role service_role bypassrls;
      create schema auth; create schema storage;
      grant usage on schema auth,storage to authenticated,anon,service_role;
      create table auth.users(id uuid primary key,email text,raw_user_meta_data jsonb default '{}',email_confirmed_at timestamptz);
      create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('lfd.uid',true),'')::uuid $$;
      create function auth.jwt() returns jsonb language sql stable as $$ select '{}'::jsonb $$;
      create table storage.buckets(id text primary key,name text, public boolean);
      create table storage.objects(bucket_id text);
    `);
    for (const name of ['schema.sql', 'admin-controls.sql', 'protections.sql', 'order-reservation.sql']) await db.exec(file('supabase/' + name));
  });
  beforeEach(() => db.exec('reset role; delete from payment_transactions; delete from order_items; delete from orders; delete from products;'));
  after(() => db.close());

  test('création complète : commande et lignes avec les prix de la base', async () => {
    const a = await product({ xaf: 1500 }), b = await product({ xaf: 200 });
    const r = await place([line(a, 2), line(b, 3)]);
    assert.equal(Number(r.amount), 3600);
    assert.equal(r.currency, 'XAF');
    assert.match(r.reference_code, /^CMD-/);
    const [order] = await rows('select * from orders where id = $1', [r.id]);
    assert.equal(order.status, 'pending');
    assert.equal(order.shipping_address, 'Douala');
    assert.deepEqual(await counts(), { orders: 1, items: 2 });
    assert.equal(await stock(a), 10);
  });

  test('dernier article refusé au second client', async () => {
    const a = await product({ stock: 1, title: 'Tisane' });
    assert.ok((await place([line(a)])).id);
    assert.deepEqual(await place([line(a)], { email: 'b@example.invalid' }), { error: 'stock', title: 'Tisane' });
    assert.deepEqual(await counts(), { orders: 1, items: 1 });
  });

  test('retenue expirée après 60 minutes', async () => {
    const a = await product({ stock: 1 });
    const first = await place([line(a)]);
    await age(first.id, 59);
    assert.equal((await place([line(a)], { email: 'b@example.invalid' })).error, 'stock');
    await age(first.id, 61);
    assert.ok((await place([line(a)], { email: 'b@example.invalid' })).id);
  });

  test('commande payée : stock décompté une seule fois', async () => {
    const a = await product({ stock: 3, xaf: 100 });
    const r = await place([line(a, 2)]);
    await db.query(`insert into payment_transactions(transaction_ref,source_type,source_id,provider,amount,currency)
      values('ref-order','order',$1,'stripe_card',200,'XAF')`, [r.id]);
    const settle = async () => (await rows("select public.settle_payment('ref-order',200,'XAF','{}') as r"))[0].r.result;
    // Un montant ou une devise absents ne valent pas un montant exact.
    for (const args of ["null,'XAF'", '200,null', "199,'XAF'"])
      assert.equal((await rows(`select public.settle_payment('ref-order',${args},'{}') as r`))[0].r.result, 'mismatch', args);
    assert.equal(await stock(a), 3);
    assert.equal(await settle(), 'settled');
    assert.equal(await settle(), 'duplicate');
    assert.equal(await stock(a), 1);
    // Payée, elle ne compte plus dans les retenues : il reste bien un article.
    assert.ok((await place([line(a)], { email: 'b@example.invalid' })).id);
  });

  test('aucune ligne orpheline après un refus ou un échec', async () => {
    const a = await product({ stock: 1 }), b = await product(), off = await product({ active: false });
    assert.equal((await place([line(b), line(a, 2)])).error, 'stock');
    assert.equal((await place([line(b), line(off)])).error, 'unavailable');
    assert.equal((await place([line(b), line(crypto.randomUUID())])).error, 'unavailable');
    assert.deepEqual(await counts(), { orders: 0, items: 0 });
    await db.exec(`create function public.test_boom() returns trigger language plpgsql as $$ begin raise exception 'boom'; end $$;
      create trigger test_boom before insert on order_items for each row execute function public.test_boom();`);
    try { await assert.rejects(place([line(b)]), /boom/); }
    finally { await db.exec('drop trigger test_boom on order_items; drop function public.test_boom();'); }
    assert.deepEqual(await counts(), { orders: 0, items: 0 });
  });

  test('doublons regroupés et entrées invalides refusées', async () => {
    const a = await product({ xaf: 100, stock: 2000 });
    const r = await place([line(a, 2), line(a.toUpperCase(), 3)]);
    assert.equal(Number(r.amount), 500);
    assert.deepEqual(await rows('select quantity from order_items'), [{ quantity: 5 }]);
    for (const items of [null, {}, [], [1], Array(51).fill(line(a)), [line(a, 0)], [line(a, 1.5)], [line(a, 1000)], [line(a, '1')], [line('x')], [line(a, 500), line(a, 500)]])
      assert.deepEqual(await place(items), { error: 'items' }, JSON.stringify(items));
    assert.deepEqual(await place([line(a)], { currency: 'GBP' }), { error: 'currency' });
  });

  test('prix EUR identiques à productPrice', async () => {
    for (const xaf of [1, 100, 655, 656, 1000, 2500, 6560, 15000, 327979, 655957, 1311914, 99999999]) {
      const a = await product({ xaf });
      const r = await place([line(a)], { currency: 'EUR', email: `eur${xaf}@example.invalid` });
      assert.equal(Number(r.amount), productPrice({ price_xaf: xaf, price_usd: 1 }, 'EUR'), String(xaf));
    }
  });

  test('prix USD lu dans price_usd', async () => {
    const a = await product({ usd: 19.99 });
    const r = await place([line(a, 3)], { currency: 'USD' });
    assert.equal(Number(r.amount), 59.97);
    assert.equal(Number((await rows('select unit_price from order_items'))[0].unit_price), 19.99);
  });

  test('montant impossible refusé', async () => {
    const decimal = await product({ xaf: 100.5 }), huge = await product({ xaf: 9999999999 });
    assert.deepEqual(await place([line(decimal)]), { error: 'amount' });
    assert.deepEqual(await place([line(huge, 2)]), { error: 'amount' });
    assert.deepEqual(await counts(), { orders: 0, items: 0 });
  });

  test('adresse obligatoire pour un article physique seulement', async () => {
    const physical = await product(), digital = await product({ digital: true });
    for (const address of [null, '  ']) assert.deepEqual(await place([line(physical), line(digital)], { address }), { error: 'address' });
    assert.ok((await place([line(digital)], { address: null })).id);
  });

  test('numérique sans contrôle de stock', async () => {
    const a = await product({ digital: true, stock: 0 });
    assert.ok((await place([line(a, 5)])).id);
    assert.ok((await place([line(a, 5)], { email: 'b@example.invalid' })).id);
  });

  test('limite de trois commandes en attente par email, sans tenir compte de la casse', async () => {
    const a = await product();
    const first = await place([line(a)]);
    await place([line(a)], { email: 'A@Example.invalid' });
    await place([line(a)]);
    assert.deepEqual(await place([line(a)]), { error: 'limit' });
    assert.ok((await place([line(a)], { email: 'b@example.invalid' })).id);
    await age(first.id, 61);
    assert.ok((await place([line(a)])).id);
  });

  test('reprise avec p_previous : même commande, coordonnées mises à jour', async () => {
    const a = await product({ stock: 1 });
    const first = await place([line(a)]);
    const again = await place([line(a)], { previous: first.id, email: 'A@example.invalid', name: 'Autre', phone: '111', address: 'Yaoundé' });
    assert.deepEqual(again, first);
    assert.deepEqual(await rows('select customer_name,customer_phone,shipping_address from orders'),
      [{ customer_name: 'Autre', customer_phone: '111', shipping_address: 'Yaoundé' }]);
    assert.deepEqual(await counts(), { orders: 1, items: 1 });
  });

  test('reprise possible même à la limite par email', async () => {
    const a = await product();
    const first = await place([line(a)]);
    await place([line(a)]);
    await place([line(a)]);
    assert.equal((await place([line(a)], { previous: first.id })).id, first.id);
  });

  test('reprise refusée si lignes, email, devise, prix, âge ou statut diffèrent', async () => {
    const a = await product({ stock: 100 }), b = await product({ stock: 100 });
    const fresh = async (options, items = [line(a)]) => {
      await db.exec('delete from order_items; delete from orders;');
      const first = await place([line(a)]);
      if (options.prepare) await options.prepare(first.id);
      const next = await place(items, { ...options, previous: first.id });
      assert.ok(next.id);
      assert.notEqual(next.id, first.id);
    };
    await fresh({}, [line(a, 2)]);
    await fresh({}, [line(b)]);
    await fresh({}, [line(a), line(b)]);
    await fresh({ email: 'b@example.invalid' });
    await fresh({ currency: 'USD' });
    await fresh({ prepare: id => age(id, 26) });
    await fresh({ prepare: id => db.query("update orders set status = 'paid' where id = $1", [id]) });
    await fresh({ prepare: () => db.query('update products set price_xaf = 1100 where id = $1', [a]) });
  });

  test('la retenue d’un autre email reste opposable malgré son identifiant', async () => {
    const a = await product({ stock: 1 });
    const first = await place([line(a)]);
    assert.equal((await place([line(a)], { previous: first.id, email: 'b@example.invalid' })).error, 'stock');
    assert.equal((await rows('select customer_email from orders'))[0].customer_email, 'a@example.invalid');
  });

  test('anon et authenticated ne peuvent pas exécuter lfd_reserve_order, service_role le peut', async () => {
    const a = await product();
    for (const role of ['anon', 'authenticated']) {
      await db.exec('reset role; set role ' + role);
      await assert.rejects(place([line(a)]), { code: '42501' });
      await assert.rejects(db.query("select public.settle_payment('x',1,'XAF','{}')"), { code: '42501' });
    }
    await db.exec('reset role; set role service_role');
    assert.ok((await place([line(a)])).id);
    assert.equal((await rows("select public.settle_payment('x',1,'XAF','{}') as r"))[0].r.result, 'unknown');
  });
});

// Vrais gestionnaires et vrai lib/api.ts, avec base simulée : ni réseau ni variables de production.
function load(path, modules, globals = {}) {
  const { outputText } = ts.transpileModule(file(path), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } });
  const exports = {};
  new vm.Script(outputText, { filename: path }).runInNewContext({
    exports, console: { error() {} }, require: key => { assert.ok(Object.hasOwn(modules, key), key); return modules[key]; }, ...globals,
  });
  return exports;
}
const api = load('lib/api.ts', {
  'server-only': {}, 'node:crypto': { __esModule: true, default: crypto }, 'next/server': { NextResponse: Response }, './supabase/server': { dbReady: () => true },
});

function orderRoute(result) {
  const calls = [];
  const { POST } = load('app/api/orders/route.ts', {
    'next/server': { NextResponse: Response }, '@/lib/api': { ...api, limit: async () => {} }, '@/lib/money': { isCurrency }, '@/lib/order-validation.mjs': validation,
    '@/lib/supabase/server': { admin: () => ({ rpc: async (name, args) => { calls.push(JSON.parse(JSON.stringify({ name, args }))); return result; } }), currentUser: async () => null },
  });
  const id = '00000000-0000-4000-8000-000000000001';
  const send = async (extra = {}) => {
    const r = await POST({ json: async () => ({ currency: 'XAF', items: [{ product_id: id, quantity: 1 }, { product_id: id, quantity: 2 }],
      name: 'Client Test', email: 'A@Example.invalid', phone: '000', address: 'Douala', ...extra }) });
    return { status: r.status, body: await r.json() };
  };
  return { send, calls, id };
}

test('route : appel de lfd_reserve_order et forme de la réponse', async () => {
  const order = { id: 'o1', reference_code: 'CMD-1', amount: 3000, currency: 'XAF' };
  const { send, calls, id } = orderRoute({ data: order, error: null });
  assert.deepEqual(await send(), { status: 200, body: order });
  const { name, args } = calls[0];
  assert.equal(name, 'lfd_reserve_order');
  assert.match(args.p_number, /^CMD-LFD-[0-9A-F]{8}$/);
  delete args.p_number;
  assert.deepEqual(args, { p_user: null, p_name: 'Client Test', p_email: 'a@example.invalid', p_phone: '000', p_address: 'Douala',
    p_currency: 'XAF', p_items: [{ product_id: id, quantity: 3 }], p_previous: null });
  await send({ previous_order_id: id, address: '' });
  assert.equal(calls[1].args.p_previous, id);
  assert.equal(calls[1].args.p_address, null);
  assert.equal((await send({ previous_order_id: 'abc' })).status, 400);
  assert.equal(calls.length, 2);
});

test('route : erreurs de lfd_reserve_order traduites', async () => {
  for (const [data, status, error] of [
    [{ error: 'unavailable' }, 409, 'Un article du panier n’est plus disponible.'],
    [{ error: 'stock', title: 'Tisane' }, 409, 'Stock insuffisant : Tisane.'],
    [{ error: 'amount' }, 409, 'Montant indisponible. / Amount unavailable.'],
    [{ error: 'address' }, 400, 'Champ obligatoire : adresse de livraison.'],
    [{ error: 'limit' }, 429, 'Vous avez déjà trois commandes en attente. Réessayez dans une heure.'],
    [{ error: 'currency' }, 400, 'Devise invalide.'],
    [{ error: 'items' }, 400, 'Panier ou quantités invalides. / Invalid cart or quantities.'],
  ]) assert.deepEqual(await orderRoute({ data, error: null }).send(), { status, body: { error } });
  assert.equal((await orderRoute({ data: null, error: { message: 'panne' } }).send()).status, 500);
});

test('paiement : commande de plus de 25 minutes refusée', async () => {
  const query = { select: () => query, eq: () => query, single: async () => ({ data: { total_amount: 100, currency: 'XAF', created_at: new Date(Date.now() - 26 * 60e3).toISOString() } }) };
  const { POST } = load('app/api/payments/initiate/route.ts', {
    'next/server': { NextResponse: Response }, '@/lib/api': { ...api, limit: async () => {} }, '@/lib/webhook-verify': { toStripeUnits: () => 0 },
    '@/lib/supabase/server': { admin: () => ({ from: () => query }), currentUser: async () => null },
  }, { process: { env: {} } });
  const r = await POST({ json: async () => ({ source_type: 'order', source_id: '00000000-0000-4000-8000-000000000001', provider: 'stripe_card' }) });
  assert.equal(r.status, 409);
  assert.deepEqual(await r.json(), { error: 'Commande expirée. Validez de nouveau votre panier.' });
});
