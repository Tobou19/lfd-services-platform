import { MessageForm } from '@/components/forms';
import { Head, PageTitle } from '@/components/sections';
import { getT } from '@/lib/lang-server';
export const generateMetadata = async () => ({ title: (await getT()).t('Carrières', 'Careers') });
export default async function Page() {
  const { t } = await getT();
  return <><PageTitle title={t('Carrières', 'Careers')} photo="equipe" /><section className="sec"><div className="wrap max-w-4xl"><Head title={t('Candidature', 'Application')}><p>{t('Présentez-vous en quelques lignes. Les candidatures spontanées sont les bienvenues.', 'Introduce yourself in a few lines. Unsolicited applications are welcome.')}</p></Head><div className="mt-10"><MessageForm kind="carriere" /></div></div></section></>;
}
