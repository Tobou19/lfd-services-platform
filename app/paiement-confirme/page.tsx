import { PaymentStatus } from '@/components/PaymentStatus';
import { getT } from '@/lib/lang-server';
export const generateMetadata = async () => ({ title: (await getT()).t('Suivi du paiement', 'Payment status'), robots: { index: false }, referrer: 'no-referrer' as const });
export default async function Page({ searchParams }: { searchParams: Promise<{ ref?: string }> }) { return <section className="sec"><div className="wrap max-w-3xl"><PaymentStatus refCode={(await searchParams).ref ?? ''} /></div></section>; }
// CinetPay renvoie le client en POST sur return_url : voir proxy.ts.
