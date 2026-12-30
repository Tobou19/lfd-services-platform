import assert from 'node:assert/strict';
import test from 'node:test';
import { matches, related } from '../lib/catalogue.mjs';

test('Recherche bilingue par préfixe, sans accents et dans le désordre', () => {
  assert.ok(matches('Infusion au gingembre séché', 'SECHE ginger tisane'));
  assert.ok(!matches('Gingembre', 'gingembre curcuma'));
});
test('Suggestions locales : proximité du contenu, disponibilité et exclusion du produit consulté', () => {
  const current = { id:'a', title:'Recettes au gingembre', description:null, category:'livre', is_digital:false, stock_quantity:1 };
  const products = [current, {...current, id:'b', title:'Guide nutrition'}, {...current, id:'c', stock_quantity:0}, {...current, id:'d', title:'Recettes au gingembre bio', is_digital:true, stock_quantity:0}];
  assert.deepEqual(related(products, current).map(p => p.id), ['d','b']);
});
