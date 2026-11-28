// Free-text search: every word typed must appear in the product's name, category, stores or evidence.

function haystack(product) {
  if (!product._hay) {
    product._hay = [product.name, product.cat, product.note, product.cond, ...product.stores]
      .join(' ')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '');
  }
  return product._hay;
}

export function queryWords(q) {
  return q.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').split(/[^a-z0-9$.+]+/).filter(Boolean);
}

export function matchesQuery(product, words) {
  if (words.length === 0) return true;
  const hay = haystack(product);
  return words.every((w) => hay.includes(w));
}
