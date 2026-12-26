import { InvoicePortal } from '@/components/InvoicePortal';
import { Head, PageTitle } from '@/components/sections';
import { getT } from '@/lib/lang-server';
export const generateMetadata = async () => ({ title: (await getT()).t('Payer une facture', 'Pay an invoice') });
export default async function Page({ searchParams }: { searchParams: Promise<{ canceled?: string }> }) {
  const { t } = await getT();
  return <><PageTitle title={t('Payer une facture', 'Pay an invoice')} photo="thes" /><section className="sec"><div className="wrap max-w-4xl">{(await searchParams).canceled && <p role="status" className="card mb-8 p-4 text-strong">{t('Paiement annulé : rien n’a été débité.', 'Payment cancelled: you have not been charged.')}</p>}<Head title={t('Retrouvez votre facture', 'Find your invoice')}><p>{t('Le numéro figure en haut de votre facture. Aucun compte n’est nécessaire.', 'The number is at the top of your invoice. No account needed.')}</p></Head><InvoicePortal /></div></section></>;
}
