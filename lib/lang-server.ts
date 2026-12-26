import 'server-only';
import { cookies } from 'next/headers';
import type { L, Lang } from './i18n';
export const getLang = async (): Promise<Lang> => ((await cookies()).get('lang')?.value === 'en' ? 'en' : 'fr');
export async function getT() {
  const lang = await getLang();
  return { lang, t: (fr: string, en: string) => (lang === 'en' ? en : fr), tr: (x: L) => x[lang] };
}
