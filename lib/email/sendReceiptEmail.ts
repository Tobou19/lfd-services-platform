import { site } from '../site';
import { button, esc, sendEmail } from './send';
export const sendReceiptEmail = (o: { to: string; clientName: string; invoiceNumber: string; amountPaid: string; transactionRef: string; isFullyPaid: boolean; pdf: Uint8Array }) =>
  sendEmail({
    to: o.to, subject: `Reçu (LFD)-Services : facture ${o.invoiceNumber}`, title: 'Confirmation de règlement',
    body: `<p>Bonjour <strong>${esc(o.clientName)}</strong>,</p><p>Votre paiement de <strong>${esc(o.amountPaid)}</strong> pour la facture <strong>${esc(o.invoiceNumber)}</strong> est validé (${o.isFullyPaid ? 'facture soldée' : 'acompte'}). Référence : ${esc(o.transactionRef)}.</p>${button(`${site.url}/api/receipts/${o.transactionRef}`, 'Télécharger le reçu PDF')}`,
    attachments: [{ filename: `recu-${o.invoiceNumber}.pdf`, content: Buffer.from(o.pdf).toString('base64') }],
  });
