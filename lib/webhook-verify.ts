import crypto from 'node:crypto';

export const hmac = (secret: string, data: string) => crypto.createHmac('sha256', secret).update(data, 'utf8').digest('hex');
export const sameHex = (a: string | null | undefined, b: string) => {
  const x = Buffer.from(a ?? ''), y = Buffer.from(b);
  return x.length === y.length && crypto.timingSafeEqual(x, y);
};

/** En-tête Stripe-Signature : t=…,v1=… sur « t.corps », tolérance de 5 minutes. */
export function verifyStripe(raw: string, header: string | null, secret: string, now = Date.now()) {
  if (!header || !secret) return false;
  const parts = header.split(',').map((p) => p.trim().split('=') as [string, string]);
  const t = parts.find(([k]) => k === 't')?.[1];
  if (!t || !(Math.abs(now / 1000 - Number(t)) <= 300)) return false;
  const expected = hmac(secret, `${t}.${raw}`);
  return parts.some(([k, v]) => k === 'v1' && sameHex(v, expected));
}

const CINETPAY_FIELDS = ['cpm_site_id', 'cpm_trans_id', 'cpm_trans_date', 'cpm_amount', 'cpm_currency', 'signature', 'payment_method', 'cel_phone_num', 'cpm_phone_prefixe', 'cpm_language', 'cpm_version', 'cpm_payment_config', 'cpm_page_action', 'cpm_custom', 'cpm_designation', 'cpm_error_message'];
/** En-tête x-token de CinetPay : HMAC des champs concaténés. */
export function verifyCinetpay(form: URLSearchParams, token: string | null, secret: string) {
  if (!token || !secret) return false;
  return sameHex(token.toLowerCase(), hmac(secret, CINETPAY_FIELDS.map((f) => form.get(f) ?? '').join('')));
}
/** Signature générique x-webhook-signature sur le corps brut. */
export const verifyGeneric = (raw: string, sig: string | null, secret: string) => Boolean(sig && secret) && sameHex(sig, hmac(secret, raw));

/** XAF n'a pas de décimales chez Stripe. */
export const toStripeUnits = (amount: number, currency: string) => Math.round(currency.toUpperCase() === 'XAF' ? amount : amount * 100);
export const fromStripeUnits = (units: number, currency: string) => (currency.toUpperCase() === 'XAF' ? units : units / 100);
