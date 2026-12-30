import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');

// Contrat structurel de la version initiale. Les ajouts intercalés sont permis.
function inOrder(source, markers) {
  let start = 0;
  for (const marker of markers) {
    const index = source.indexOf(marker, start);
    assert.ok(index !== -1, 'Élément absent ou déplacé : ' + marker);
    start = index + (Array.isArray(source) ? 1 : marker.length);
  }
}

test('Accueil — ordre des sections historiques', () => {
  inOrder(read('app/page.tsx'), [
    '<HeroSlider', 'services, de la phytothérapie', 'portails en ligne',
    'portals.map', 'academy.title', 'academy.quote', 'mission.title', 'mission.values.map',
    '<HowWeHelp', '<Brands', '<ServicesGrid', '<Figures', '<Newsletter', '<ContactStrip',
  ]);
});

test('Administration — huit onglets historiques et leur composant', () => {
  const source = read('components/admin/AdminConsole.tsx');
  const tabs = source.match(/const TABS\s*=\s*\{([^}]+)\}/)?.[1];
  assert.ok(tabs, 'Table des onglets introuvable');
  inOrder(tabs.replace(/['"\s]/g, ''), [
    'Factures:Invoices', 'Séminaires:Events', 'Médias:Media', 'ScannerQR:QrTicketScanner',
    'Boutique:Products', 'Académie:Courses', 'Demandes:Requests', 'Tarifs:Rates',
  ]);
  assert.match(source, /Object\.keys\(TABS\)/);
});

test('Navigation — groupes et destinations historiques sur ordinateur et mobile', () => {
  const source = read('lib/site.ts').split('export const nav =')[1].split('];')[0];
  const paths = Array.from(source.matchAll(/href:\s*['"]([^'"]+)['"]/g), m => m[1]);
  inOrder(paths, [
    '/', '/la-mission', '/la-mission', '/notre-travail', '/nos-convictions', '/notre-charte',
    '/la-direction', '/reservation', '/academie', '/services', '/boutique', '/seminaires',
    '/seminaires', '/seminaires?type=seminaire_en_ligne', '/seminaires?type=conference_presentiel',
    '/seminaires?type=sommet_hybride', '/espace-membre', '/contact', '/la-lettre', '/carrieres',
  ]);
  inOrder(read('components/Header.tsx'), ['nav.map(', 'n.children.map(', 'nav.map(', 'n.children.map(']);
});
