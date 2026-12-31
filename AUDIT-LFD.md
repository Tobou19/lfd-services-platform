# LFD Services · Revue de la branche refonte-lfd

Périmètre local sous Node 22.24.0. B consigne les observations de conception et les contrôles défensifs. Aucun encaissement. Vérification SQL distante avec annulation des écritures de test. Les mesures commerciales restent à établir.

## 1 · Identité et mouvement

- **A — Médias et outils**. Sur les volumes C et E, 41 590 chemins de fichiers accessibles correspondant aux extensions recherchées, ressources logicielles incluses. Inventaire privé hors Git. Bandeau original conservé avec ses trois images. Visuel supplémentaire dans la FAQ sur ordinateur. Les poivrons de la FAQ sont une illustration originale du même ensemble que le menu. Les deux présentations ABA Center évoquent dix services et pèsent plus de 286 Mo chacune. Les treize GLB repérés ne sont pas nécessaires à cette composition.
- **B — Diagnostic**. Le bandeau initial montait trois images et changeait de texte toutes les sept secondes.
- **C — Réalisation**. HeroSlider conserve ses trois messages, donne la priorité au visuel courant et suspend la progression en arrière-plan. Perspective CSS sur les cartes des portails au survol. Palette initiale conservée. Aucune nouvelle dépendance de production.
- **D — Validation**. Captures Chrome sur ordinateur et mobile. Deux extraits vidéo de la visite virtuelle du projet agricole sont proposés sur demande. Les 13 photos extraites du menu ne sont pas incluses dans cette livraison.

## 2 · Accueil

- **A**. React, Lucide, photos de la section précédente, textes bilingues.
- **B**. Les raccourcis de réservation et de boutique nécessitaient de parcourir plusieurs messages ou sections.
- **C**. Les sections, les chiffres et les quatre portails restent à leur place. Trois réponses dépliables complètent la page avant la newsletter. Aucun avis client inventé.
- **D**. Sélection du deuxième message et ouverture de la FAQ dans Chrome. Pour mesurer la conversion, comparer le nombre de réservations confirmées au nombre de visites du parcours, après validation du dispositif de mesure.

## 3 · Mobile

- **A**. Tailwind, HTML dialog, affichage adaptatif des images.
- **B**. Les déplacements automatiques des contenus et la navigation dense compliquaient la lecture sur petit écran.
- **C**. Menu modal, recherche et sélection de devise, contrôles tactiles, mouvement réduit, ajustements du panier.
- **D**. Accueil, boutique, réservation et services répondent HTTP 200 sans débordement horizontal du document à 320, 375 et 1 440 px dans Chrome. Tester encore Safari iOS, clavier seul, lecteur d’écran, réseau lent et performances réelles. Aucune mesure de 60 FPS ni de Core Web Vitals en production.

## 4 · Recherche et commerce

- **A**. JavaScript local, tests Node, catalogue et tarifs Supabase existants.
- **B**. La normalisation des lignes et les calculs monétaires exigeaient des règles partagées et testables.
- **C**. lib/order-validation.mjs regroupe les identifiants, limite le panier à 50 lignes et 999 unités par produit et additionne en unités monétaires entières. app/api/orders/route.ts relit les prix et le stock actifs. Recherche par intentions, synonymes et préfixes, tri et suggestions TF-IDF par similarité textuelle. Pas de modèle conversationnel ni de profilage.
- **D**. 21 tests locaux passent, dont 15 ajoutés. La création de la commande et de ses lignes reste en deux écritures avec suppression compensatoire. Les prestataires de paiement ne sont pas connectés à ce test.

## 5 · Administration

- **A**. Console React, client Supabase, migration supabase/admin-controls.sql appliquée sur le projet Supabase LFD.
- **B**. Il manquait une vue consolidée des opérations en attente et un historique dédié des changements de rôles.
- **C**. Quatre compteurs actualisés toutes les 60 secondes si la page est visible. Confirmation de rôle, contrôle administrateur, protection contre la modification de son propre rôle et vérification du rôle précédent. Historique des changements de rôle et des créations ou modifications de dix tables, alerte interne sur 24 heures. Renommage des médias et édition des couvertures de produits par URL.
- **D**. Migration exécutée et testée sur PostgreSQL embarqué avec Auth et Storage simulés. Sur préproduction, vérifier avec des comptes de démonstration les vues client, personnel et administrateur, un changement de rôle confirmé et son événement. Le journal ne couvre pas les suppressions, peut avoir un acteur absent pour les opérations serveur et reste modifiable par un administrateur de base. Pas de stockage immuable externe ni d’alerte hors console.

## 6 · Audit et priorités

- **A**. Next Metadata, JSON-LD Organization, sitemap, TypeScript, Chrome et Playwright hors dépôt.
- **B**. La compilation ne démontre ni l’encaissement, ni les permissions en base, ni la conformité juridique.
- **C**. Métadonnées bilingues, liens de catalogue et événements normalisés, navigation clavier et lien vers le contenu.
- **D**. Validation locale par les commandes ci-dessous. Priorités avant généralisation.

1. **P0 avant publication** — Vérifier les droits des visuels, les coordonnées de l’éditeur, les conditions de vente, annulations, livraisons, remboursements, les finalités de traitement et durées de conservation avec le responsable compétent. Valider les contenus de santé, les pays desservis et les chiffres de mission. Aucun avis juridique ou médical délivré.
2. **P0 avant encaissement** — Sur préproduction isolée, sauvegarder la base, appliquer la migration, vérifier les comptes et les historiques. Utiliser les scénarios officiels de test Stripe et CinetPay pour succès, annulation, remboursement et notification répétée. Vérifier une seule délivrance et le rapprochement facture, commande et stock. Regrouper les écritures de commande dans une transaction SQL et définir la réservation de stock.
3. **P1** — Exporter les événements vers une destination indépendante à rétention contrôlée, configurer les alertes et tester la restauration. Vérifier l’indexation sur le domaine définitif, les données structurées, les traductions et les performances sur téléphone réel.
4. **P2** — Mesurer les recherches sans réponse et les abandons avec des données agrégées. Évaluer un assistant conversationnel seulement sur des réponses validées, sans collecte de données de santé.

## Reproduire

Avec Node 22 et le fichier de verrouillage du dépôt, exécuter npm ci, npm test puis npm run build -- --webpack. Démarrer avec npm start. Les portails connectés nécessitent une configuration de test conforme au README. Ne jamais versionner .env.local.

## Validation complémentaire avant publication Git

- Node 22, 21 tests réussis et contrôle TypeScript réussi. Les tests structurels couvrent les sections de la page initiale, les menus et les onglets administratifs.
- Les six scénarios de tests/payment-routes.test.mjs exécutent les gestionnaires de paiement avec des réponses simulées. Aucun appel à Stripe ou CinetPay, aucune carte ni aucun portefeuille débité. Les clés de test ne sont pas configurées. La livraison réelle de notifications et les encaissements restent à vérifier en environnement prestataire de test.
- tests/supabase-admin.test.mjs applique schema.sql puis admin-controls.sql sur PGlite. Données de démonstration, comptes et stockage simulés. Contrôles des rôles, du journal et des règlements.
- Sur le projet Supabase lfd-services-platform, 15 tables publiques avec RLS activée avant migration. La fonction settle_payment a traité une commande fictive de 300 XAF, puis reconnu le doublon. Stock de 10 à 7 puis 7. Annulation de la sous-transaction et vérification de l’absence des quatre enregistrements. Ce test séquentiel ne mesure pas les appels concurrents.
- Migration lfd_04_admin_controls (20261230125751) déployée sur le projet lfd-services-platform. Ne pas la rejouer sur ce projet. Les 11 déclencheurs sont actifs et la sécurité par ligne est activée sur admin_events. Après migration, nouvelle vérification du règlement, du doublon et de la création de l’événement de commande avec annulation des données de test. Les changements de rôle ont été testés sur des comptes fictifs locaux.

## Complément éditorial · contenus LFD

- Les 13 préparations reprennent les menus LFD illustré et Caraïbes. Le lexique suit la fiche des ingrédients. Les illustrations des ingrédients et les poivrons de la FAQ ont été créés avec ImageGen puis conditionnés en WebP. Les illustrations ne constituent pas un guide botanique.
- Les indications de trajet reprennent les fiches bilingues de Yaoundé et Bafoussam. Les horaires spécifiques à certaines démarches ne sont pas présentés comme horaires généraux. La configuration WhatsApp du site reste prioritaire sur le numéro du communiqué public.
- Les deux extraits muets de 18 secondes proviennent des visites APS10 en français et en anglais du projet ABA Mega Center 2. Ils sont identifiés comme simulations. Affiches extraites de chaque vidéo. Aucun fichier Office, inventaire privé ni dossier individuel inclus.
- Les 24 tests Node couvrent notamment la présence des images, les liens du menu, les vidéos et les sections historiques.

## Cycle du 30 décembre 2026 · attaque puis correctifs

Ce cycle remplace plusieurs limites signalées plus haut. Migration `lfd_05_protections` (`supabase/protections.sql`) déjà appliquée au projet LFD : ne pas la rejouer.

| Faille trouvée | Correctif |
|---|---|
| Deux clients pouvaient acheter la dernière unité | `place_order` : commande et lignes en une transaction, stock sous verrou et retenu une heure |
| Une commande restait payable des mois plus tard à l'ancien prix | Paiement à lancer sous 25 minutes |
| Deux onglets ouvraient deux paiements | `open_payment` : une seule page ouverte par achat, moyen et montant |
| Aucune limite d'envoi sur les formulaires | 30 envois par 10 minutes et par visiteur (20 pour la recherche de facture), adresse IP hachée |
| Journal modifiable, suppressions et billets absents | Journal en ajout seul, lignes chaînées par SHA-256, contrôle affiché dans la console |
| Envois anonymes chassant les opérations du personnel | Vue filtrée sur les opérations utiles |
| Aucune politique de sécurité du contenu | CSP avec jeton unique par page (`proxy.ts`) |
| Copie cachée injectable par une adresse e-mail | Caractères `?`, `&` et `%` refusés |
| Un seul chiffre sur huit entièrement visible sur mobile | Grille fixe, sans défilement automatique |

Ajouts visuels : feuilles 3D en WebGL natif sur ordinateur (`components/Leaves3D.tsx`), apparitions, profondeur et carte redressée au défilement en CSS. Tout est coupé si le visiteur demande moins de mouvement. La 3D reste absente sur téléphone et en mode économie de données.

Mesures locales de l'accueil : LCP 1,9 s et CLS inférieur à 0,001 sur mobile simulé (1,6 Mbit/s, 150 ms, processeur ralenti quatre fois), 345 Ko transférés. 60 images par seconde sur ordinateur avec un rendu logiciel. Ces chiffres n'incluent pas la latence de production.

Limites restantes : un même client peut encore ouvrir deux paiements s'il change de moyen ou de montant ; un client qui passe deux commandes avec la même adresse n'est pas bloqué par sa propre réservation de stock ; un administrateur de la base peut désactiver les protections du journal, et la suppression des dernières lignes ne se voit qu'avec une copie externe. Les pages `/mentions-legales` et `/confidentialite` décrivent le fonctionnement réel du site mais doivent être complétées et validées par un professionnel. Les conditions de vente restent à rédiger.

## Validation de la reprise Claude et intégration à la version 30a4b0d

Les six agents ont terminé. Les agents documentaires ont inventorié les 144 ressources sans en lire le contenu. Aucun média supplémentaire n’a été publié à partir de cette analyse. Le code des agents a été adapté aux changements plus récents de la branche principale, notamment la limitation des requêtes, le paiement partagé entre onglets, la protection du journal, les pages légales et les effets du bandeau.

- Sous Node 22, 49 tests réussis, vérification TypeScript et compilation de production avec Webpack. Contrôles Chrome locaux sur neuf pages, en français et en anglais, à 320, 375 et 1 440 pixels. Les essais incluent les menus, le titre du carrousel, la pause du défilement, les illustrations et la lecture vidéo.
- Deux clients PostgreSQL ont demandé le dernier article sur une base temporaire. Après validation de la première transaction, la seconde a reçu un refus de stock.
- Migration lfd_06_order_reservation, version 20261230204346, appliquée sur Supabase. La route de commande utilise lfd_reserve_order. La fonction place_order(jsonb,jsonb) existante reste en place. Le serveur réserve les quantités pendant 60 minutes, avec 25 minutes pour lancer le paiement. Vérification distante avec données fictives annulées après contrôle du montant, de la disponibilité et du règlement en double.
- Les prestataires Stripe et CinetPay restent simulés. Les remboursements, les notifications tardives au-delà de la retenue et les parcours authentifiés avec des comptes de démonstration nécessitent encore des essais intégrés.

## Ressources LFD reçues le 31 décembre 2026

- Boutique : produits nommés, prix en dollars repris du menu 2027 et présentés comme indicatifs. La photo `lfd-produit-8` n'est plus affichée, car son étiquette porte une promesse de guérison.
- Contact : photo de la façade d'un centre, repères de Douala, d'Abakaliki et de Libreville repris de la page 13 du menu 2027.
- Menu vivant : six boissons décrites par leur seule composition et service premium.
- Notre travail : six images de synthèse du projet ABA Mega Center 2, signalées comme non construites.
- Non publiés : affiches et descriptions qui annoncent la prévention ou le traitement de maladies, produits NDC, TET, EFT, RVH et RGH, schéma automobile de marque tierce, tarifs d'hébergement.
