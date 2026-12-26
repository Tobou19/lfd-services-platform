import { AuthForm } from '@/components/AuthForm';
import { getT } from '@/lib/lang-server';
export const generateMetadata = async () => ({ title: (await getT()).t('Connexion', 'Sign in') });
export default async function Page({ searchParams }: { searchParams: Promise<{ redirect?: string }> }) {
  const { t } = await getT();
  return <section className="sec"><div className="wrap max-w-lg"><h1 className="mb-8 text-[42px]">{t('Connexion', 'Sign in')}</h1><AuthForm redirect={(await searchParams).redirect} /></div></section>;
}
