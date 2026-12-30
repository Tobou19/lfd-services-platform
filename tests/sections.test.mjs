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

test('Menu vivant — treize plats distincts et leurs illustrations WebP', () => {
  const menu = read('app/menu-vivant/page.tsx');
  const dishes = menu.match(/const dishes\s*=\s*\[([\s\S]*?)\];/)?.[1];
  assert.ok(dishes);
  const ids = Array.from(dishes.matchAll(/\[\s*['"]([a-z-]+)['"]/g), m => m[1]);
  assert.equal(ids.length, 13);
  assert.equal(new Set(ids).size, 13);
  for (const id of ids) {
    const image = readFileSync(new URL('../public/illustrations-lfd/' + id + '.webp', import.meta.url));
    assert.equal(image.toString('ascii', 8, 12), 'WEBP', id);
  }
  inOrder(menu, ['groups.map(', 'g.items.map(', '<Image', 't(fr,en)', 't(desc,detail)']);
});

test('Services — menu accessible dans la grille et la page, retour et réservation', () => {
  inOrder(read('app/services/page.tsx'), [
    '<PageTitle', '<ServicesGrid', 'id="alimentation"', 'href="/menu-vivant"',
    '<Photo k="legumes"', '<MessageForm', '<HowWeHelp', '<Figures',
  ]);
  inOrder(read('components/sections.tsx'), ['href={s.href}', 'pole=alimentation_vivante', 'href="/menu-vivant"']);
  inOrder(read('app/menu-vivant/page.tsx'), ['href="/services#alimentation"', 'href="/reservation?pole=alimentation_vivante"']);
  assert.match(read('app/sitemap.ts'), /['"]\/menu-vivant['"]/);
});

test('Notre travail — vidéo bilingue intégrée sans déplacer les sections historiques', () => {
  assert.match(read('app/notre-travail/page.tsx'), /<AboutPage slug="notre-travail"/);
  inOrder(read('components/AboutPage.tsx'), [
    '<Backdrop', 'a.paragraphs.map(', '<AfricaMap', "slug === 'notre-travail' && <ProjectFilm",
    '<Shortcuts', '<HowWeHelp', '<Figures',
  ]);
  const film = read('components/ProjectFilm.tsx');
  inOrder(film, ["'/medias-lfd/cultures-' + lang", 'href="/menu-vivant"', '<video', 'controls', 'preload="none"', 'poster=', '<source', 'video/mp4', '<figcaption']);
  for (const lang of ['fr', 'en']) {
    const base = '../public/medias-lfd/cultures-' + lang;
    assert.equal(readFileSync(new URL(base + '.mp4', import.meta.url)).toString('ascii', 4, 8), 'ftyp');
    assert.equal(readFileSync(new URL(base + '.webp', import.meta.url)).toString('ascii', 8, 12), 'WEBP');
  }
});
