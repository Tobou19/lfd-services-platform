export const CURRENCIES = ['XAF', 'USD', 'EUR'] as const;
export type Currency = (typeof CURRENCIES)[number];
/** Parité fixe officielle du franc CFA. */
export const XAF_PER_EUR = 655.957;
export const isCurrency = (c: unknown): c is Currency => CURRENCIES.includes(c as Currency);

export function productPrice(p: { price_xaf: number | string; price_usd: number | string }, c: Currency) {
  if (c === 'USD') return Number(p.price_usd);
  // Une seule division d'entiers : même centime que lfd_reserve_order, sans erreur d'arrondi sur les conversions exactes.
  if (c === 'EUR') return Math.ceil((Number(p.price_xaf) * 100_000) / Math.round(XAF_PER_EUR * 1000)) / 100;
  return Number(p.price_xaf);
}
export const money = (n: number | string, c: string, lang = 'fr') =>
  new Intl.NumberFormat(lang === 'en' ? 'en-US' : 'fr-FR', { style: 'currency', currency: c, currencyDisplay: c === 'XAF' ? 'code' : 'symbol', maximumFractionDigits: c === 'XAF' ? 0 : 2 }).format(Number(n));
