const fold = value => value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/[^a-z0-9]+/g, ' ').trim();
const aliases = { ebook: 'numerique', ebooks: 'numerique', herbal: 'plante', herbs: 'plante', tisane: 'infusion', tea: 'infusion', ginger: 'gingembre', turmeric: 'curcuma' };
const tokens = value => fold(value).split(' ').filter(Boolean).map(word => Object.hasOwn(aliases, word) ? aliases[word] : word);

/** @param {string} text @param {string} query */
export function matches(text, query) {
  const words = tokens(text);
  return tokens(query).every(term => words.some(word => word.startsWith(term)));
}

/**
 * TF-IDF local, similarité cosinus. Le catalogue sert de corpus.
 * @template {{id:string, title:string, description:string|null, category:string, stock_quantity:number, is_digital:boolean}} T
 * @param {T[]} products @param {T} current @returns {T[]}
 */
export function related(products, current) {
  const frequency = new Map();
  const docs = products.map(product => {
    const counts = new Map();
    for (const word of tokens(product.title + ' ' + product.title + ' ' + (product.description ?? ''))) {
      if (word.length > 3) counts.set(word, (counts.get(word) ?? 0) + 1);
    }
    for (const word of counts.keys()) frequency.set(word, (frequency.get(word) ?? 0) + 1);
    return { product, counts };
  });
  for (const { counts } of docs) {
    let norm = 0;
    for (const [word, count] of counts) {
      const weight = (1 + Math.log(count)) * Math.log((1 + docs.length) / frequency.get(word));
      norm += weight * weight;
      counts.set(word, weight);
    }
    for (const [word, weight] of counts) counts.set(word, weight / Math.sqrt(norm));
  }
  const source = docs.find(d => d.product.id === current.id)?.counts;
  return docs.filter(({product: p}) => p.id !== current.id && (p.stock_quantity > 0 || p.is_digital))
    .map(({product, counts}) => {
      let score = product.category === current.category ? 0.35 : 0;
      for (const [term, weight] of counts) score += (source?.get(term) ?? 0) * weight;
      return { product, score };
    }).sort((a,b) => b.score - a.score).slice(0,3).map(d => d.product);
}
