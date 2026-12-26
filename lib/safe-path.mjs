/** Chemin interne après connexion, sinon ''. Les navigateurs suppriment tabulations et retours : « /<tab>/site.com » mènerait dehors. */
export const safePath = (p) => (typeof p === 'string' && /^\/(?![/\\])[^\x00-\x20\\]*$/.test(p) ? p : '');
