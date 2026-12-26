/** Traduction des messages d'erreur de l'API pour la version anglaise. */
const EN: Record<string, string> = {
  'Aucune facture ne correspond à ce numéro et à cet email.': 'No invoice matches this number and email.',
  'Cette facture n’a plus de solde à régler.': 'This invoice has no outstanding balance.',
  'Montant invalide.': 'Invalid amount.',
  'Adresse email invalide.': 'Invalid email address.',
  'Numéro Mobile Money obligatoire.': 'A Mobile Money number is required.',
  'Le Mobile Money n’accepte que les montants en XAF.': 'Mobile Money only accepts XAF amounts.',
  'Le Mobile Money exige un montant multiple de 5 XAF. Choisissez la carte ou ajustez le montant.': 'Mobile Money requires a multiple of 5 XAF. Use a card or adjust the amount.',
  'Le paiement Mobile Money n’est pas encore activé.': 'Mobile Money payment is not enabled yet.',
  'Le paiement par carte n’est pas encore activé.': 'Card payment is not enabled yet.',
  'La passerelle de paiement a refusé la demande. Réessayez ou choisissez un autre moyen.': 'The payment gateway declined the request. Try again or use another method.',
  'Ce créneau n’est pas disponible.': 'This time slot is not available.',
  'Ce créneau vient d’être pris. Choisissez-en un autre.': 'This time slot was just taken. Please choose another.',
  'Cet événement est complet.': 'This event is full.',
  'Les inscriptions sont closes.': 'Registration is closed.',
  'Un article du panier n’est plus disponible.': 'An item in your cart is no longer available.',
  'Connectez-vous pour vous inscrire à un cours.': 'Sign in to enrol in a course.',
  'Connectez-vous pour vous inscrire.': 'Sign in to enrol.',
  'Inscription déjà active.': 'You are already enrolled.',
  'Un billet valide est requis.': 'A valid ticket is required.',
  'La salle n’est pas encore ouverte.': 'The room is not open yet.',
  'Accès réservé.': 'Access restricted.',
  'Réservation expirée. Recommencez pour obtenir une nouvelle place.': 'Your hold has expired. Start again to get a new slot.',
  'Transaction introuvable.': 'Transaction not found.',
};
export const localError = (m: string, lang: string) =>
  lang === 'en' ? EN[m] ?? m.replace(/^Champ obligatoire : /, 'Required field: ').replace(/^Stock insuffisant : /, 'Insufficient stock: ') : m;
