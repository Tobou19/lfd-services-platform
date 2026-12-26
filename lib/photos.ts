// Photos de Burst (Shopify), usage commercial gratuit : https://burst.shopify.com/licenses/shopify-some-rights-reserved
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
};
export type PhotoKey = keyof typeof photos;
/** Une photo par service, dans l'ordre de `services` (lib/site.ts). */
export const servicePhotos: PhotoKey[] = ['tisane', 'bouquet', 'salade', 'mains', 'menthe', 'mer', 'gingembre', 'equipe'];
export const eventPhotos: PhotoKey[] = ['mer', 'arbre', 'meditation', 'rosee', 'tisane', 'infusions'];
export const coursePhotos: PhotoKey[] = ['basilic', 'menthe', 'bouquet', 'gingembre', 'huile'];
