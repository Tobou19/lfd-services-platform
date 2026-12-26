import { Backdrop } from '@/components/Photo';
import { Figures, Head, nn, Shortcuts } from '@/components/sections';
import { getT } from '@/lib/lang-server';
import { charter } from '@/lib/site';
export const generateMetadata = async () => ({ title: (await getT()).t('Notre charte', 'The Charter') });
export default async function Page() {
  const { t, tr } = await getT();
  return <>
    <section className="deep relative overflow-hidden bg-forest"><Backdrop k="infusions" /><div className="wrap relative flex min-h-[520px] items-center"><h1 className="text-[64px] leading-none md:max-w-1/2 md:text-[92px]">{t('Notre charte', 'The Charter')}</h1></div></section>
    <section className="sec"><div className="wrap"><Head kick={t('À propos de (LFD)-Services', 'About (LFD)-Services')} title={t('Dix engagements envers nos bénéficiaires', 'Ten commitments to the people we support')} />
      <ol className="mt-12 divide-y divide-line border-y border-line">{charter.map(([a, b], i) => <li key={i} className="grid gap-3 py-8 md:grid-cols-[110px_1fr_1.4fr] md:items-baseline"><span className="font-head text-[44px] font-semibold leading-none text-accent">{nn(i)}</span><h3 className="text-[26px]">{tr(a)}</h3><p className="text-lg">{tr(b)}</p></li>)}</ol></div></section>
    <Shortcuts /><Figures /></>;
}
