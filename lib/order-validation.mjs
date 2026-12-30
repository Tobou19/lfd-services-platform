export const MAX_LINES = 50;
export const MAX_QUANTITY = 999;

/** @param {unknown} items @returns {Map<string, number> | null} */
export function quantities(items) {
  if (!Array.isArray(items) || !items.length || items.length > MAX_LINES) return null;
  const result = new Map();
  for (const item of items) {
    if (!item || typeof item.product_id !== 'string' ||
        !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(item.product_id) ||
        !Number.isInteger(item.quantity) || item.quantity < 1) return null;
    const id = item.product_id.toLowerCase();
    const count = (result.get(id) ?? 0) + item.quantity;
    if (count > MAX_QUANTITY) return null;
    result.set(id, count);
  }
  return result;
}

/**
 * Somme en unités entières, dans les limites de NUMERIC(12,2).
 * @param {{price: number, quantity: number}[]} lines
 * @param {string} currency
 */
export function orderTotal(lines, currency) {
  const factor = currency === 'XAF' ? 1 : 100;
  let units = 0;
  for (const {price, quantity} of lines) {
    const rounded = Math.round(price * factor);
    if (rounded <= 0 || rounded / factor !== price || !Number.isInteger(quantity) || quantity < 1) return null;
    units += rounded * quantity;
    if (!Number.isSafeInteger(units) || units >= 1e10 * factor) return null;
  }
  return units ? units / factor : null;
}
