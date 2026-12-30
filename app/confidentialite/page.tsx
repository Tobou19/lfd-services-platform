import { LegalPage } from '@/components/LegalPage';
import { getT } from '@/lib/lang-server';
import { site } from '@/lib/site';
export const generateMetadata = async () => ({ title: (await getT()).t('Confidentialité', 'Privacy') });
export default async function Page() {
  const { t } = await getT();
  const mail = site.email ? <a className="text-accent underline" href={`mailto:${site.email}`}>{site.email}</a> : t('la page Contact', 'the Contact page');
  const list = (x: string[]) => <ul className="list-disc space-y-2 pl-6">{x.map((v) => <li key={v}>{v}</li>)}</ul>;
  return <LegalPage title={t('Confidentialité', 'Privacy')} intro={t('Cette page décrit les données que ce site enregistre, leur utilité et la façon de les faire corriger ou supprimer.', 'This page describes the data this site stores, what it is for and how to have it corrected or deleted.')} parts={[
    [t('Ce que nous enregistrons', 'What we store'), list([
      t('Rendez-vous : nom, email, téléphone, séance, date et remarque facultative.', 'Appointments: name, email, phone, session, date and optional note.'),
      t('Commandes et factures : nom, email, téléphone, adresse de livraison, articles et montants.', 'Orders and invoices: name, email, phone, delivery address, items and amounts.'),
      t('Compte membre : nom, email, téléphone, entreprise si vous l’indiquez, inscriptions aux cours et billets.', 'Member account: name, email, phone, company if provided, course enrolments and tickets.'),
      t('Messages, candidatures et inscription à La Lettre.', 'Messages, job applications and Letter subscriptions.')])],
    [t('Vos informations de santé', 'Your health information'), <p key="s">{t('N’écrivez pas de détails médicaux dans les formulaires. Parlez-en pendant la séance. Une remarque de rendez-vous reste lisible par l’équipe chargée des réservations.', 'Please do not write medical details in the forms. Discuss them during the session. A booking note can be read by the team handling appointments.')}</p>],
    [t('Pourquoi', 'Why'), <p key="p">{t('Répondre à votre demande, organiser la séance, livrer une commande, établir une facture, donner accès aux cours et envoyer La Lettre si vous l’avez demandée. Nous ne vendons pas ces données et ce site n’utilise pas de publicité ciblée.', 'To answer your request, organise the session, deliver an order, issue an invoice, give access to courses and send The Letter if you asked for it. We do not sell this data and this site does not use targeted advertising.')}</p>],
    [t('Qui y a accès', 'Who has access'), <p key="q">{t('Le personnel autorisé de (LFD)-Services et les prestataires techniques nécessaires au service : Supabase (base de données, hébergée à Paris), Vercel (hébergement du site), Resend (envoi des emails), Stripe et CinetPay (paiements). Votre numéro de carte ou votre code Mobile Money est saisi chez le prestataire de paiement : le site ne le reçoit pas.', 'Authorised (LFD)-Services staff and the technical providers needed to run the service: Supabase (database, hosted in Paris), Vercel (site hosting), Resend (email delivery), Stripe and CinetPay (payments). Your card number or Mobile Money code is entered with the payment provider: this site never receives it.')}</p>],
    ['Cookies', <p key="c">{t('Le site utilise des cookies nécessaires : langue, devise et connexion à votre compte. Votre panier est gardé dans votre navigateur. Aucun cookie publicitaire n’est déposé.', 'The site uses necessary cookies: language, currency and account sign-in. Your cart is kept in your browser. No advertising cookies are set.')}</p>],
    [t('Vos demandes', 'Your requests'), <p key="d">{t('Pour consulter, corriger ou supprimer vos données, ou quitter La Lettre, écrivez à ', 'To view, correct or delete your data, or unsubscribe from The Letter, write to ')}{mail}. {t('Certaines pièces, comme les factures, peuvent devoir être conservées pour respecter la loi.', 'Some records, such as invoices, may have to be kept to comply with the law.')}</p>],
  ]} />;
}
