# (LFD)-Services : site du centre de santé naturelle

Structure de navigation et ordre des sections repris du site modèle, données LFD, fonctions du cahier des charges.
Next.js 16, TypeScript, Tailwind 4, Supabase, Stripe, CinetPay (MTN MoMo et Orange Money), Resend.

## Démarrer

1. Node 22, puis `npm install`.
2. Créer un projet Supabase vierge et exécuter, dans cet ordre, `supabase/schema.sql`, `supabase/admin-controls.sql`, `supabase/protections.sql` puis `supabase/order-reservation.sql` dans l'éditeur SQL. `supabase/seed-demo.sql` ajoute des fiches de démonstration (facultatif).
3. Dans Supabase, garder « Confirm email » **activé** : un bénéficiaire voit ses factures grâce à son email vérifié.
   Dans Authentication > URL Configuration : Site URL = adresse du site, Redirect URLs = `<adresse>/**`. Brancher un SMTP (Resend par exemple) : l'envoi intégré à Supabase est très limité.
4. Copier `.env.example` en `.env.local` et le remplir. `npm run dev`, puis http://localhost:3000.
5. Créer un compte sur `/inscription`, puis lui donner le rôle admin :
   `UPDATE public.profiles SET role = 'admin' WHERE email = '…';`

Sans clés, la vitrine s'affiche et les portails indiquent qu'ils sont indisponibles.

## Changer les données du site

| À changer | Où |
|---|---|
| Textes, menu, 8 services, chiffres, charte, marques (FR et EN) | `lib/site.ts` |
| Email, WhatsApp, téléphones, adresse, réseaux sociaux | `.env.local` (une ligne vide n'est pas affichée) |
| Factures, événements, médias, produits, cours, tarifs, demandes | `/admin` |
| Couleurs et polices | `app/globals.css` |
| Photos et logo | `lib/photos.ts`, `public/images` |
| Galerie « Nos produits en images » (légendes) | `productPhotos` dans `lib/photos.ts` |

## Correspondance avec le site modèle

| Page d'origine | Page LFD |
|---|---|
| Home | `/` |
| Mission, Work, Belief, Creed, Messenger | `/la-mission`, `/notre-travail`, `/nos-convictions`, `/notre-charte`, `/la-direction` |
| Booking | `/reservation` |
| Dominus | `/academie` |
| Services | `/services` |
| Store, fiche produit, panier | `/boutique`, `/boutique/[slug]`, panier latéral |
| Live Experience | `/seminaires`, `/seminaires/[slug]` |
| Mentoring | `/espace-membre` |
| Contact, Futurespective, Careers | `/contact`, `/la-lettre`, `/carrieres` |

Ajouts du cahier des charges : `/payer-facture`, `/paiement-confirme`, `/connexion`, `/inscription`, `/admin`.

## Paiements

- Webhook unique : `https://VOTRE-DOMAINE/api/webhooks/payments`. Stripe : événements `checkout.session.completed`, `checkout.session.async_payment_succeeded` et `checkout.session.expired`.
- Le montant vient toujours de la base, jamais du navigateur. Le règlement est atomique : un doublon est ignoré.
- Une commande non payée retient le stock 60 minutes ; le paiement doit être lancé dans les 25 minutes. Sur une base existante, appliquer `supabase/order-reservation.sql` **avant** de publier le code : sans la fonction `lfd_reserve_order`, toute commande échoue.
- Un tarif de rendez-vous à 0 affiche « Sur devis ».
- Tester chaque moyen de paiement dans le mode test de la passerelle avant l'ouverture.

## Vérifier et publier

- `npm run typecheck`, `npm test`, `npm run build`
- `PAYMENT_WEBHOOK_SECRET=… npm run test:webhook -- <UUID_FACTURE>` : crée un vrai règlement, sur une facture de test uniquement.
- L'offre Vercel Hobby est réservée à un usage non commercial : passer en Pro avant d'encaisser.
- Publier sur Vercel ou tout hébergeur Node, avec les variables de `.env.example`.
- `supabase/reset-test-data.sql` vide les données de test avant l'ouverture. **Irréversible** : il efface aussi les comptes clients. Sauvegarder d'abord.

## Écarts volontaires avec le cahier des charges

| Cahier | Ici | Raison |
|---|---|---|
| `middleware.ts` | `proxy.ts` | Renommé dans Next.js 16 |
| `auth-helpers-nextjs` | `@supabase/ssr` | Ancien paquet abandonné |
| Reçus dans un stockage public | Stockage privé, lien temporaire | Un reçu contient des données personnelles |
| Webhook à signature maison | Signatures natives Stripe et CinetPay en plus | Les passerelles n'envoient pas l'en-tête prévu |
| `access_level` par défaut `paid` | `student` | `paid` était refusé par la contrainte de la table |
| Cabinet de conseil stratégique | Centre de santé naturelle (services, séances, rayons, niveaux 1 à 5) | Choix de LFD |
| 12 tables | 15 tables | Tarifs, messages et newsletter |
| Scanner `BarcodeDetector` | `jsqr` | Absent d'iPhone et de Firefox |

## Règles éditoriales santé

- Aucune promesse de guérison ni allégation thérapeutique, y compris dans les fiches produits.
- Garder l'avertissement `healthNotice` (pied de page, réservation, produits à base de plantes et alimentation).
- Ne pas collecter d'information médicale par les formulaires.
- Faire relire les textes et vérifier les autorisations requises dans chaque pays.

## Couleurs et photos

- Palette LFD (vert, violet, or, blanc, noir) : variables en tête de `app/globals.css`. La classe `deep` inverse les couleurs sur les zones sombres.
- Photos : [Burst](https://burst.shopify.com/licenses/shopify-some-rights-reserved), usage commercial gratuit, crédit facultatif, **revente des photos interdite**. Page d'origine d'une photo : `https://burst.shopify.com/photos/<nom du fichier sans .jpg>`.
- Ces photos sont des illustrations : ne pas les présenter comme les centres, l'équipe ou les bénéficiaires de LFD.
- Pour mettre une photo de LFD : déposer le fichier dans `public/images`, puis changer `file` et `alt` dans `lib/photos.ts`. Obtenir l'accord écrit de toute personne reconnaissable.

## Limites connues

- Le naira (NGN) n'est pas accepté : XAF, USD et EUR seulement.
- Pas de limitation du nombre de requêtes sur les formulaires : l'activer chez l'hébergeur (pare-feu).
- La Lettre collecte les inscriptions ; l'envoi des numéros n'est pas inclus.
- L'administration est en français. Elle ne modifie pas une facture émise et ne supprime pas de fiche : passer par Supabase.
