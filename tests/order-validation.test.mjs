import assert from 'node:assert/strict';
import test from 'node:test';
import { quantities, orderTotal } from '../lib/order-validation.mjs';

const product_id = '12345678-abcd-1234-5678-123456789abc';
const line = { product_id, quantity: 1 };
test('Panier : regrouper les lignes du même article avant de contrôler le plafond', () => {
  assert.deepEqual(quantities([line, {...line, product_id: product_id.toUpperCase(), quantity: 998}]), new Map([[product_id, 999]]));
  assert.equal(quantities([line, {...line, quantity: 999}]), null);
});
test('Panier : refuser les lignes invalides et les paniers trop longs sans les tronquer', () => {
  for (const input of [null, [], [null], Array(51).fill(line), [{...line, product_id:'x'}]]) assert.equal(quantities(input), null);
  for (const quantity of [0, -1, 1.2, true, '3', NaN]) assert.equal(quantities([{product_id, quantity}]), null);
});
test('Totaux : précision monétaire et limites de stockage', () => {
  assert.equal(orderTotal([{price:0.1,quantity:3},{price:1.25,quantity:2}], 'USD'), 2.8);
  assert.equal(orderTotal([{price:125,quantity:2}], 'XAF'), 250);
  for (const price of [0, -1, NaN, Infinity, 0.01, 1e10]) assert.equal(orderTotal([{price,quantity:1}], 'XAF'), null);
  assert.equal(orderTotal([{price:1.235,quantity:1}], 'EUR'), null);
});
