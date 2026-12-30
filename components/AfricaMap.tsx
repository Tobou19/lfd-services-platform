import { getT } from '@/lib/lang-server';
import { Head } from './sections';

/** Carte de la mission. Si un pays s'ajoute : le passer en or dans public/images/carte-afrique.svg et compléter la légende. */
export async function AfricaMap() {
  const { t } = await getT();
  const key = [['bg-[#d4af37]', t('Nous y agissons : Cameroun, Nigeria, Gabon', 'We work here: Cameroon, Nigeria, Gabon')], ['bg-[#0b5d34]', t('Notre mission vise aussi ces 51 pays', 'Our mission also aims to reach these 51 countries')]];
  return (
    <section className="sec bg-panel"><div className="wrap grid items-center gap-12 lg:grid-cols-2">
      <div><Head kick={t('Notre horizon', 'Our horizon')} title={t('Une mission pour les 54 pays d’Afrique', 'A mission for all 54 African countries')} />
        <ul className="mt-8 space-y-4 text-lg">{key.map(([c, x]) => <li key={c} className="flex items-center gap-4"><span aria-hidden className={`h-5 w-5 shrink-0 rounded-full ${c}`} />{x}</li>)}</ul></div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/images/carte-afrique.svg" alt={t('Carte de l’Afrique : Cameroun, Nigeria et Gabon en or, les autres pays en vert', 'Map of Africa: Cameroon, Nigeria and Gabon in gold, the other countries in green')} width={800} height={820} loading="lazy" className="stand mx-auto h-auto w-full max-w-xl" />
    </div></section>
  );
}
