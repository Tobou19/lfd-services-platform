import 'server-only';
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from 'pdf-lib';
import { admin } from '../supabase/server';

export type InvoiceForPdf = {
  invoice_number: string; client_name: string; client_email: string; client_phone?: string | null; status: string;
  items: { label: string; quantity: number; unit_price: number }[];
  tax_amount: number | string; total_amount: number | string; amount_paid: number | string; currency: string;
};

/** Les polices PDF standard n'encodent que WinAnsi : espaces fines de fr-FR et caractères hors jeu sont remplacés. */
const safe = (s: unknown) => String(s ?? '').replace(/[\u202F\u00A0\u2009\s]/g, ' ').replace(/[^\x20-\x7E\u00A1-\u00FF\u2013\u2014\u2018\u2019\u201C\u201D\u2022\u2026\u20AC\u0152\u0153]/g, '?');
const num = (n: unknown) => safe(Number(n).toLocaleString('fr-FR'));

export async function renderInvoicePdf(inv: InvoiceForPdf, transactionRef: string) {
  const pdf = await PDFDocument.create();
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold), regular = await pdf.embedFont(StandardFonts.Helvetica);
  const gold = rgb(0.83, 0.69, 0.22), gray = rgb(0.35, 0.35, 0.35), green = rgb(0.05, 0.45, 0.25), black = rgb(0, 0, 0), white = rgb(1, 1, 1);
  let page: PDFPage = pdf.addPage([595, 842]);
  const fit = (s: string, w: number, size: number, f: PDFFont) => { let t = safe(s); while (t.length > 1 && f.widthOfTextAtSize(t, size) > w) t = t.slice(0, -1); return t; };
  const put = (s: unknown, x: number, y: number, size = 9, f = regular, color = black, w = 500) => page.drawText(fit(String(s ?? ''), w, size, f), { x, y, size, font: f, color });
  const right = (s: unknown, x: number, y: number, size = 9, f = regular, color = black) => { const t = safe(s); page.drawText(t, { x: x - f.widthOfTextAtSize(t, size), y, size, font: f, color }); };

  page.drawRectangle({ x: 0, y: 740, width: 595, height: 102, color: rgb(0.02, 0.2, 0.12) });
  put('(LFD)-SERVICES', 45, 795, 22, bold, gold);
  put('Centre de santé naturelle', 45, 775, 9, regular, rgb(0.8, 0.8, 0.8), 290);
  right('REÇU DE PAIEMENT', 550, 797, 12, bold, white);
  right(`N° ${inv.invoice_number}`, 550, 778, 10, bold, gold);

  put('FACTURÉ À', 45, 695, 9, bold, gray);
  put(inv.client_name, 45, 677, 11, bold, black, 270);
  put(inv.client_email, 45, 662, 9, regular, gray, 270);
  put(inv.client_phone, 45, 647, 9, regular, gray, 270);
  put('DÉTAILS DU RÈGLEMENT', 330, 695, 9, bold, gray);
  put(`Réf. ${transactionRef}`, 330, 677, 8, regular, black, 220);
  put(`Date : ${new Date().toLocaleDateString('fr-FR', { timeZone: 'Africa/Douala' })}`, 330, 662);
  put(inv.status === 'paid' ? 'PAYÉ INTÉGRALEMENT' : 'ACOMPTE VERSÉ', 330, 647, 9, bold, green);

  let y = 602;
  const head = () => {
    page.drawRectangle({ x: 45, y: y - 6, width: 505, height: 24, color: rgb(0.95, 0.95, 0.95) });
    put('DÉSIGNATION', 55, y + 2, 9, bold); right('QTÉ', 400, y + 2, 9, bold); right(`TOTAL (${inv.currency})`, 540, y + 2, 9, bold);
    y -= 28;
  };
  head();
  for (const i of inv.items ?? []) {
    if (y < 170) { page = pdf.addPage([595, 842]); y = 780; head(); }
    put(i.label, 55, y, 9.5, regular, black, 310); right(num(i.quantity), 400, y, 9.5); right(num(Number(i.quantity) * Number(i.unit_price)), 540, y, 9.5, bold);
    y -= 22;
  }
  y -= 14;
  for (const [l, v, c] of [['TAXES', inv.tax_amount, gray], ['TOTAL FACTURÉ', inv.total_amount, black], ['MONTANT RÉGLÉ', inv.amount_paid, green], ['SOLDE RESTANT', Math.max(0, Number(inv.total_amount) - Number(inv.amount_paid)), black]] as const) {
    put(l, 330, y, 10, bold, c); right(`${num(v)} ${inv.currency}`, 540, y, 10, bold, c); y -= 18;
  }
  put('(LFD)-Services • Document généré électroniquement.', 45, 45, 8, regular, gray);
  return pdf.save();
}

/** Génère le reçu, le range dans le bucket privé lfd-receipts et renvoie son chemin. */
export async function generateAndStoreInvoicePdf(invoiceId: string, transactionRef: string) {
  const db = admin();
  const { data: inv, error } = await db.from('invoices').select('*').eq('id', invoiceId).single();
  if (error || !inv) throw new Error(`Facture introuvable : ${invoiceId}`);
  const bytes = await renderInvoicePdf(inv, transactionRef);
  const path = `recus/${inv.id}/${transactionRef}.pdf`;
  const up = await db.storage.from('lfd-receipts').upload(path, bytes, { contentType: 'application/pdf', upsert: true });
  if (up.error) throw new Error(`Envoi du PDF : ${up.error.message}`);
  const saved = await db.from('invoices').update({ pdf_url: path }).eq('id', invoiceId);
  if (saved.error) throw new Error(saved.error.message);
  return { path, bytes, invoice: inv };
}
