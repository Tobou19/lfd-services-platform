import { AuthForm } from '@/components/AuthForm';
import { getT } from '@/lib/lang-server';
export const generateMetadata = async () => ({ title: (await getT()).t('Créer un compte', 'Create an account') });
export default async function Page({ searchParams }: { searchParams: Promise<{ redirect?: string }> }) {
  const { t } = await getT();
  return <section className="sec"><div className="wrap max-w-lg"><h1 className="mb-8 text-[42px]">{t('Créer un compte', 'Create an account')}</h1><AuthForm signup redirect={(await searchParams).redirect} /></div></section>;
}
