// ─────────────────────────────────────────────────────────────
// TOUTES LES DONNÉES LFD DU SITE : c'est le seul fichier à modifier
// pour changer un texte de la vitrine. { fr, en } sur chaque entrée.
// ─────────────────────────────────────────────────────────────
import { l } from './i18n';

const env = {
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL, whatsapp: process.env.NEXT_PUBLIC_WHATSAPP, address: process.env.NEXT_PUBLIC_ADDRESS,
};
export const site = {
  name: '(LFD)-Services',
  url: process.env.NEXT_PUBLIC_APP_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000'),
  baseline: l('Centre de santé naturelle', 'Natural health centre'),
  email: env.email || '', whatsapp: env.whatsapp ?? '+237 671 836 002',
  phones: (process.env.NEXT_PUBLIC_PHONES || '').split(',').map((p) => p.trim()).filter(Boolean),
  address: env.address || 'Yaoundé · Bafoussam, Cameroun',
  socials: [
    ['Facebook', process.env.NEXT_PUBLIC_FACEBOOK_URL], ['Instagram', process.env.NEXT_PUBLIC_INSTAGRAM_URL],
    ['LinkedIn', process.env.NEXT_PUBLIC_LINKEDIN_URL], ['YouTube', process.env.NEXT_PUBLIC_YOUTUBE_URL],
  ].filter((s): s is [string, string] => Boolean(s[1])),
};
export const whatsappLink = () => `https://wa.me/${site.whatsapp.replace(/\D/g, '')}`;

/** Même arborescence que le menu d'origine : Accueil, À propos (5), Réservation, programme, services, boutique, live (3), membre, contact, lettre, carrières. */
export const nav = [
  { label: l('Accueil', 'Home'), href: '/' },
  { label: l('Le centre', 'About'), href: '/la-mission', children: [
    { label: l('La mission', 'The Mission'), href: '/la-mission' },
    { label: l('Notre travail', 'The Work'), href: '/notre-travail' },
    { label: l('Nos convictions', 'The Belief'), href: '/nos-convictions' },
    { label: l('Notre charte', 'The Charter'), href: '/notre-charte' },
    { label: l('La direction', 'Leadership'), href: '/la-direction' },
  ] },
  { label: l('Réservation', 'Booking'), href: '/reservation' },
  { label: l('Académie', 'Academy'), href: '/academie' },
  { label: l('Services', 'Services'), href: '/services' },
  { label: l('Boutique', 'Store'), href: '/boutique' },
  { label: l('Expériences live', 'Live'), href: '/seminaires', children: [
    { label: l('Tous les événements', 'All events'), href: '/seminaires' },
    { label: l('Séminaires en ligne', 'Online seminars'), href: '/seminaires?type=seminaire_en_ligne' },
    { label: l('Conférences en présentiel', 'In-person conferences'), href: '/seminaires?type=conference_presentiel' },
    { label: l('Rencontres hybrides', 'Hybrid gatherings'), href: '/seminaires?type=sommet_hybride' },
  ] },
  { label: l('Espace membre', 'Members'), href: '/espace-membre' },
  { label: l('Contact', 'Contact'), href: '/contact' },
  { label: l('La Lettre', 'Newsletter'), href: '/la-lettre' },
  { label: l('Carrières', 'Careers'), href: '/carrieres' },
];

export const hero = [
  { text: l('Centre de santé naturelle, nous vous accompagnons vers un meilleur équilibre par les plantes, l’alimentation et l’écoute.', 'As a natural health centre, we support you towards better balance through plants, food and attentive listening.'), cta: l('Notre approche', 'Our approach'), href: '/notre-travail' },
  { text: l('Phytothérapie, alimentation vivante, séances psychoénergétiques : un accompagnement adapté à chaque bénéficiaire.', 'Herbal care, living food, psycho-energetic sessions: support adapted to each person.'), cta: l('Nos services', 'Our services'), href: '/services' },
  { text: l('Réservez, apprenez, participez et réglez en ligne, en XAF, en USD ou en EUR.', 'Book, learn, attend and pay online, in XAF, USD or EUR.'), cta: l('Prendre rendez-vous', 'Book an appointment'), href: '/reservation' },
];

export const portals = [
  { title: l('Payer une facture', 'Pay an invoice'), text: l('Retrouvez votre facture avec son numéro et votre email, sans créer de compte.', 'Find your invoice with its number and your email, no account needed.'), href: '/payer-facture' },
  { title: l('Réserver une séance', 'Book a session'), text: l('Choisissez une séance, une date et un format, en visioconférence ou au centre.', 'Choose a session, a date and a format, by video or at the centre.'), href: '/reservation' },
  { title: l('Boutique officielle', 'Official store'), text: l('Produits à base de plantes, alimentation vivante, livres et guides.', 'Plant-based products, living food, books and guides.'), href: '/boutique' },
  { title: l('Espace membre', 'Member area'), text: l('Séminaires en direct, médiathèque protégée et cours des niveaux 1 à 5.', 'Live seminars, protected media library and level 1 to 5 courses.'), href: '/espace-membre' },
];

export const academy = {
  title: l('L’Académie de santé naturelle', 'The Natural Health Academy'),
  intro: l('Un programme en cinq niveaux pour comprendre les bases de la santé naturelle et les appliquer avec prudence au quotidien.', 'A five-level programme to understand the basics of natural health and apply them carefully in daily life.'),
  quote: l('Apprendre à prendre soin de soi, pas à pas, avec des repères clairs et des limites bien posées.', 'Learning to care for yourself, step by step, with clear guidance and well-defined limits.'),
  promises: [l('Comprendre les principes de l’hygiène de vie.', 'Understand the principles of healthy living.'), l('Connaître les plantes courantes, leurs usages et leurs précautions.', 'Know common plants, their uses and their precautions.'), l('Composer des repas simples et vivants.', 'Prepare simple, living meals.')],
  audience: [l('Les bénéficiaires qui veulent devenir acteurs de leur bien-être.', 'People who want to take an active part in their well-being.'), l('Les familles qui souhaitent mieux manger et mieux vivre.', 'Families who want to eat and live better.'), l('Les personnes qui veulent suivre le parcours complet, du niveau 1 au niveau 5.', 'People who want to follow the full path, from level 1 to level 5.')],
  axes: [
    { title: l('Hygiène de vie', 'Healthy living'), text: l('Sommeil, mouvement, respiration, eau.', 'Sleep, movement, breathing, water.') },
    { title: l('Plantes', 'Plants'), text: l('Reconnaître, préparer, connaître les précautions.', 'Recognise, prepare, know the precautions.') },
    { title: l('Alimentation vivante', 'Living food'), text: l('Choisir, associer et préparer des aliments frais.', 'Choose, combine and prepare fresh food.') },
    { title: l('Équilibre intérieur', 'Inner balance'), text: l('Détente, écoute de soi et gestion du quotidien.', 'Relaxation, self-awareness and daily life.') },
    { title: l('Transmission', 'Sharing'), text: l('Partager ces repères avec ses proches, sans se substituer aux soignants.', 'Share this guidance with loved ones, without replacing health professionals.') },
  ],
};

export const mission = {
  kicker: l('Notre mission', 'Our mission'),
  title: l('Prendre soin de la personne entière, naturellement.', 'Caring for the whole person, naturally.'),
  text: l('(LFD)-Services est un centre de santé naturelle. Nous réunissons la phytothérapie, l’alimentation vivante, les séances psychoénergétiques et la formation pour offrir à chaque bénéficiaire un accompagnement humain, clair et suivi.', '(LFD)-Services is a natural health centre. We bring together herbal care, living food, psycho-energetic sessions and training to offer each person clear, humane and ongoing support.'),
  values: [
    { word: l('ÉCOUTE', 'LISTENING'), text: l('Un temps d’échange avant toute proposition.', 'Time to talk before any suggestion.') },
    { word: l('NATURE', 'NATURE'), text: l('Les plantes et l’alimentation au cœur de l’approche.', 'Plants and food at the heart of the approach.') },
    { word: l('ÉQUILIBRE', 'BALANCE'), text: l('Un accompagnement au rythme de chacun.', 'Support at each person’s own pace.') },
  ],
};

export const help = [
  { title: l('Consultation', 'Consultation'), text: l('Être écouté et orienté', 'Be heard and guided'), href: '/reservation' },
  { title: l('Académie', 'Academy'), text: l('Apprendre du niveau 1 au niveau 5', 'Learn from level 1 to level 5'), href: '/academie' },
  { title: l('Boutique', 'Store'), text: l('Retrouver nos produits', 'Find our products'), href: '/boutique' },
];

/** Les 8 services du centre. Aucune promesse de guérison : garder cette règle en modifiant les textes. */
export const services = [
  { title: l('Consultation d’orientation', 'Guidance consultation'), text: l('Un premier échange pour comprendre vos besoins et choisir l’accompagnement adapté.', 'A first conversation to understand your needs and choose suitable support.'), href: '/reservation?pole=orientation' },
  { title: l('Phytothérapie', 'Herbal care'), text: l('Un accompagnement par les plantes, avec les précautions d’usage expliquées.', 'Support through plants, with precautions for use explained.'), href: '/reservation?pole=phytotherapie' },
  { title: l('Alimentation vivante', 'Living food'), text: l('Des repères pour une alimentation fraîche, simple et peu transformée.', 'Guidance for fresh, simple and minimally processed food.'), href: '/reservation?pole=alimentation_vivante' },
  { title: l('Séances psychoénergétiques', 'Psycho-energetic sessions'), text: l('Des séances de détente et de recentrage, en complément de votre suivi habituel.', 'Relaxation and centring sessions, alongside your usual care.'), href: '/reservation?pole=psychoenergetique' },
  { title: l('Formation, niveaux 1 à 5', 'Training, levels 1 to 5'), text: l('Un parcours progressif pour apprendre à prendre soin de soi.', 'A step-by-step path to learn to care for yourself.'), href: '/academie' },
  { title: l('Séminaires et ateliers', 'Seminars and workshops'), text: l('Des rencontres en ligne, au centre ou hybrides, avec billet électronique.', 'Online, on-site or hybrid gatherings with e-tickets.'), href: '/seminaires' },
  { title: l('Boutique officielle', 'Official store'), text: l('Produits à base de plantes, alimentation vivante, livres et guides.', 'Plant-based products, living food, books and guides.'), href: '/boutique' },
  { title: l('Règlement des factures', 'Invoice payment'), text: l('Paiement en ligne par Mobile Money ou carte, reçu PDF immédiat.', 'Online payment by Mobile Money or card, with an instant PDF receipt.'), href: '/payer-facture' },
];

/** Chiffres vérifiables tirés de la plateforme. Ajoutez vos résultats réels (bénéficiaires accompagnés, années d’activité…) quand ils sont confirmés. */
export const figures = [
  { n: 54, label: l('pays d’Afrique visés par notre mission', 'African countries our mission aims to reach') },
  { n: 3, label: l('pays où nous agissons : Cameroun, Nigeria, Gabon', 'countries where we work: Cameroon, Nigeria, Gabon') },
  { n: 8, label: l('services de santé naturelle', 'natural health services') },
  { n: 4, label: l('services en ligne', 'online services') },
  { n: 3, label: l('devises acceptées : XAF, USD, EUR', 'accepted currencies: XAF, USD, EUR') },
  { n: 3, label: l('moyens de paiement : MTN MoMo, Orange Money, carte', 'payment methods: MTN MoMo, Orange Money, card') },
  { n: 5, label: l('niveaux de formation', 'training levels') },
  { n: 2, label: l('langues : français et anglais', 'languages: French and English') },
];

/** Mur de marques : noms confirmés uniquement. Ajoutez vos partenaires ici. */
export const brands = ['ABA SHOP', 'ABA MALL', 'OHM AUTOS', 'MTN MoMo', 'Orange Money', 'Stripe', 'CinetPay'];

export const about = {
  'la-mission': { title: l('La mission', 'The Mission'), paragraphs: [mission.text,
    l('Nos centres de Yaoundé et de Bafoussam accueillent les bénéficiaires, et notre action s’étend au reste du Cameroun, au Nigeria et au Gabon.', 'Our centres in Yaoundé and Bafoussam welcome visitors, and our work extends to the rest of Cameroon, Nigeria and Gabon.'),
    l('Notre mission vise les 54 pays d’Afrique : rendre la santé naturelle accessible sur tout le continent, un pays après l’autre.', 'Our mission aims to reach all 54 African countries: making natural health accessible across the continent, one country at a time.')] },
  'notre-travail': { title: l('Notre travail', 'The Work'), paragraphs: [
    l('Tout commence par un échange : votre situation, vos habitudes, vos attentes. Nous vous proposons ensuite un accompagnement et nous vous expliquons chaque étape.', 'Everything starts with a conversation: your situation, habits and expectations. We then suggest a form of support and explain every step.'),
    l('Notre accompagnement complète le suivi médical et ne le remplace pas. Nous ne posons pas de diagnostic et nous ne demandons jamais d’arrêter un traitement prescrit.', 'Our support complements medical care and does not replace it. We do not make diagnoses and never ask anyone to stop a prescribed treatment.')] },
  'nos-convictions': { title: l('Nos convictions', 'The Belief'), paragraphs: [
    l('Nous croyons que l’alimentation, le repos et les gestes du quotidien comptent dans l’équilibre de chacun. Nous préférons les changements simples et durables aux promesses rapides.', 'We believe food, rest and daily habits matter for everyone’s balance. We prefer simple, lasting changes to quick promises.'),
    l('Nous croyons aussi que naturel ne veut pas dire sans risque : une plante peut avoir des contre-indications, et chaque bénéficiaire doit en être informé.', 'We also believe natural does not mean risk-free: a plant can have contraindications, and everyone must be told about them.')] },
  'la-direction': { title: l('La direction', 'Leadership'), paragraphs: [
    l('(LFD)-Services est pilotée par son Central Management Board (CMB), l’instance qui fixe les orientations et signe les communications officielles.', '(LFD)-Services is led by its Central Management Board (CMB), the body that sets direction and signs official communications.'),
    l('Le CMB coordonne les centres, la formation, les séminaires et la boutique, et veille à la qualité de l’accueil de chaque bénéficiaire.', 'The CMB coordinates the centres, training, seminars and store, and oversees the quality of care given to every visitor.')] },
} as const;

export const charter = [
  [l('Écoute', 'Listening'), l('Nous prenons le temps de comprendre avant de proposer.', 'We take time to understand before suggesting.')],
  [l('Confidentialité', 'Confidentiality'), l('Ce que vous nous confiez reste entre vous et l’équipe qui vous accompagne.', 'What you tell us stays between you and the team supporting you.')],
  [l('Honnêteté', 'Honesty'), l('Nous ne promettons aucune guérison et nous disons ce que nous ne savons pas.', 'We promise no cure and we say what we do not know.')],
  [l('Prudence', 'Caution'), l('Nous vous interrogeons sur vos traitements et vos allergies avant de proposer une plante.', 'We ask about your treatments and allergies before suggesting a plant.')],
  [l('Complémentarité', 'Complementarity'), l('Nous vous orientons vers un médecin dès que la situation le demande.', 'We refer you to a doctor whenever the situation calls for it.')],
  [l('Transparence des prix', 'Price transparency'), l('Le montant, les taxes et le solde figurent sur chaque facture.', 'Amount, taxes and balance appear on every invoice.')],
  [l('Respect', 'Respect'), l('Nous accueillons chaque personne sans jugement.', 'We welcome every person without judgement.')],
  [l('Consentement', 'Consent'), l('Rien ne se fait sans explication ni sans votre accord.', 'Nothing is done without explanation and your agreement.')],
  [l('Transmission', 'Knowledge sharing'), l('Nous formons les bénéficiaires pour qu’ils gagnent en autonomie.', 'We train people so they become more autonomous.')],
  [l('Amélioration continue', 'Continuous improvement'), l('Nous tirons des leçons de chaque accompagnement.', 'We learn from every person we support.')],
];
/** Affiché dans le pied de page, à la réservation et dans la boutique. À conserver. */
export const healthNotice = l('Nos services et produits accompagnent le bien-être. Ils ne remplacent ni un diagnostic, ni un traitement, ni l’avis d’un médecin. Ne modifiez pas un traitement sans avis médical. En cas d’urgence, contactez les services de secours.', 'Our services and products support well-being. They do not replace a diagnosis, a treatment or a doctor’s advice. Do not change any treatment without medical advice. In an emergency, contact the emergency services.');

export const letter = {
  title: l('La Lettre (LFD)', 'The (LFD) Letter'),
  lead: l('Le rendez-vous écrit de la santé naturelle : une idée utile, expliquée simplement.', 'Your written appointment with natural health: one useful idea, simply explained.'),
  segments: [
    [l('Le message', 'The message'), l('Ce qu’il faut retenir en une phrase.', 'The key point in one sentence.')],
    [l('Le mot du centre', 'A word from the centre'), l('L’éclairage de notre équipe sur le sujet.', 'Our team’s view on the topic.')],
    [l('La plante', 'The plant'), l('Une plante, ses usages traditionnels et ses précautions.', 'One plant, its traditional uses and its precautions.')],
    [l('Dans l’assiette', 'On the plate'), l('Un aliment ou une préparation simple.', 'One food or simple preparation.')],
    [l('Le geste du quotidien', 'The daily habit'), l('Une habitude à essayer cette semaine.', 'One habit to try this week.')],
    [l('Le lexique', 'The glossary'), l('Un terme de santé naturelle défini clairement.', 'A natural health term, clearly defined.')],
    [l('La question', 'The question'), l('De quoi échanger en famille.', 'Something to discuss with your family.')],
  ],
};

export const departments = {
  orientation: l('Consultation d’orientation', 'Guidance consultation'), phytotherapie: l('Phytothérapie', 'Herbal care'),
  alimentation_vivante: l('Alimentation vivante', 'Living food'), psychoenergetique: l('Séance psychoénergétique', 'Psycho-energetic session'),
};
export const categories = { plantes: l('Produits à base de plantes', 'Plant-based products'), alimentation: l('Alimentation vivante', 'Living food'), livre: l('Livres', 'Books'), guide_numerique: l('Guides numériques', 'Digital guides') };
export const eventTypes = { seminaire_en_ligne: l('Séminaire en ligne', 'Online seminar'), conference_presentiel: l('Conférence en présentiel', 'In-person conference'), sommet_hybride: l('Rencontre hybride', 'Hybrid gathering') };
export const levels = { niveau_1: l('Niveau 1', 'Level 1'), niveau_2: l('Niveau 2', 'Level 2'), niveau_3: l('Niveau 3', 'Level 3'), niveau_4: l('Niveau 4', 'Level 4'), niveau_5: l('Niveau 5', 'Level 5') };
