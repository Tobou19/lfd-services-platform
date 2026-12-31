// Fichiers « lfd-… » : images fournies par (LFD)-Services. Les autres : photos de Burst (Shopify), usage commercial gratuit : https://burst.shopify.com/licenses/shopify-some-rights-reserved
// Pour utiliser une photo de LFD : déposez le .jpg dans public/images et changez `file` et `alt` ici.
import { l } from './i18n';
export const photos = {
  herbes: { file: 'fresh-mixed-herbs', alt: l('Herbes fraîches mélangées', 'Fresh mixed herbs') },
  arbre: { file: 'woman-practices-yoga-under-a-large-tree', alt: l('Femme pratiquant le yoga sous un grand arbre', 'Woman practising yoga under a large tree') },
  thes: { file: 'gold-spoons-in-a-row-filled-with-loose-leaf-tea', alt: l('Cuillères dorées remplies de thé en feuilles', 'Gold spoons filled with loose-leaf tea') },
  infusions: { file: 'spoons-lined-up-holding-loose-leaf-tea', alt: l('Cuillères alignées de feuilles à infuser', 'Lined-up spoons of loose-leaf tea') },
  basilic: { file: 'fresh-basil-plant', alt: l('Plant de basilic frais', 'Fresh basil plant') },
  rosee: { file: 'basil-leaves-glisten-faintly-from-raindrops', alt: l('Feuilles de basilic couvertes de gouttes de pluie', 'Basil leaves covered in raindrops') },
  sauge: { file: 'a-hand-holds-a-bunch-of-sage', alt: l('Main tenant un bouquet de sauge', 'Hand holding a bunch of sage') },
  meditation: { file: 'woman-meditates-cross-legged-under-a-tree', alt: l('Femme méditant assise sous un arbre', 'Woman meditating under a tree') },
  huile: { file: 'thyme-and-rosemary-infused-oil', alt: l('Huile infusée au thym et au romarin', 'Oil infused with thyme and rosemary') },
  tisane: { file: 'cup-of-herbal-tea', alt: l('Tasse de tisane tenue à la main', 'Hand-held cup of herbal tea') },
  bouquet: { file: 'fresh-herb-flatlay', alt: l('Herbes fraîches posées à plat', 'Flat lay of fresh herbs') },
  salade: { file: 'fresh-garden-salad', alt: l('Salade fraîche du jardin', 'Fresh garden salad') },
  mains: { file: 'yoga-anjali-mudra', alt: l('Mains jointes en posture de recueillement', 'Hands joined in a meditative gesture') },
  menthe: { file: 'woman-tearing-mint-leaves', alt: l('Femme effeuillant de la menthe', 'Woman tearing mint leaves') },
  mer: { file: 'breathing-and-yoga-by-the-sea', alt: l('Exercice de respiration face à la mer', 'Breathing exercise by the sea') },
  gingembre: { file: 'ginger-ground-and-raw-root', alt: l('Gingembre en racine et en poudre', 'Ginger root and powder') },
  equipe: { file: 'team-working-together-with-laptops', alt: l('Équipe travaillant sur ordinateur', 'Team working on laptops') },
  fruits: { file: 'banana-berry-bowl', alt: l('Bol de banane et de fruits rouges', 'Banana and berry bowl') },
  famille: { file: 'lfd-consultation-famille', alt: l('Famille reçue en consultation', 'Family at a consultation') },
  conference: { file: 'lfd-conference-salle', alt: l('Public assis face à un conférencier', 'Audience seated in front of a speaker') },
  casques: { file: 'lfd-seminaire-casques', alt: l('Participants équipés de casques pendant un séminaire', 'Attendees wearing headsets during a seminar') },
  jus: { file: 'lfd-jus-carotte', alt: l('Verre de jus de carotte et carottes fraîches', 'Glass of carrot juice and fresh carrots') },
  jusVerre: { file: 'lfd-jus-carotte-verre', alt: l('Jus de carotte avec une paille', 'Carrot juice with a straw') },
  legumes: { file: 'lfd-legumes-fruits', alt: l('Assortiment de légumes et de fruits frais', 'Assortment of fresh vegetables and fruit') },
  plantes: { file: 'lfd-mains-plantes', alt: l('Mains tenant des plantes', 'Hands holding plants') },
  centre: { file: 'lfd-centre', alt: l('Façade verte d’un centre (LFD)-Services', 'Green façade of an (LFD)-Services centre') },
  bandeau: { file: 'lfd-bandeau-plantes', alt: l('Plantes', 'Plants') },
};
/** Vos produits en images, affichés sous la boutique. `title` ajoute une légende, `usd` le prix du menu 2027 en dollars américains. */
export const productPhotos: { file: string; title?: ReturnType<typeof l>; usd?: number }[] = [
  { file: 'lfd-produit-beurre-cacao', title: l('Beurre de cacao pressé à froid, 250 g', 'Cold-pressed cacao butter, 250 g'), usd: 17 },
  { file: 'lfd-produit-soin-capillaire', title: l('Soin capillaire, 500 g', 'Hair care, 500 g'), usd: 17 },
  { file: 'lfd-produit-soin-buccal', title: l('Soin buccal', 'Buccal care'), usd: 17 },
  { file: 'lfd-produit-4', title: l('VITAF, aliment vital, 500 g', 'VITAF, Vital Food, 500 g'), usd: 25 },
  { file: 'lfd-produit-5', title: l('Vital Fufu, 500 g', 'Vital Fufu, 500 g'), usd: 25 },
  { file: 'lfd-produit-6', title: l('Royal Sandwich', 'Royal Sandwich'), usd: 9 },
  // lfd-produit-8 est écarté : son étiquette porte une promesse de guérison.
  ...['2', '3', '7'].map((n) => ({ file: `lfd-produit-${n}`, title: l('Nourriture vivante', 'Living food') })),
  { file: 'lfd-produit-1' },
];
export type PhotoKey = keyof typeof photos;
/** Une photo par service, dans l'ordre de `services` (lib/site.ts). */
export const servicePhotos: PhotoKey[] = ['famille', 'plantes', 'jus', 'mains', 'menthe', 'conference', 'gingembre', 'equipe'];
export const eventPhotos: PhotoKey[] = ['conference', 'casques', 'mer', 'arbre', 'jusVerre', 'tisane'];
export const coursePhotos: PhotoKey[] = ['basilic', 'menthe', 'bouquet', 'gingembre', 'huile'];
