export type Lang = 'fr' | 'en';
export type L = { fr: string; en: string };
export const l = (fr: string, en: string): L => ({ fr, en });
