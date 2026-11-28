// Turns the raw ledger rows into product objects the views use: offers sorted cheapest first, each with its
// discount, check time and source, plus the product's verdict.

import { ledger } from './data/deals.js';
import { SOURCES, CROSS_CHECKS } from './data/sources.js';
import { judgeDeal } from './verdict.js';

/** Which source an offer's price was read from, by its check flag. */
function sourceOf(check, url) {
  if (check === 's' || check === 'n') return { at: SOURCES.store.read, label: 'Store page + ' + SOURCES.list.short, url };
  if (check === 'k') return { at: SOURCES.tech.read, label: SOURCES.tech.short, url: SOURCES.tech.url };
  return { at: SOURCES.list.read, label: SOURCES.list.short, url: SOURCES.list.url };
}

function toOffer([store, was, now, url, check = '']) {
  const src = sourceOf(check, url);
  return {
    store,
    was,
    now,
    url,
    check,
    pct: (was - now) / was,
    saving: was - now,
    checkedAt: src.at,
    source: src.label,
    sourceUrl: src.url,
  };
}

/** Cheapest first; on a tie the offer with the lower printed usual price (the more honest one) wins. */
function byPrice(a, b) {
  return a.now - b.now || a.was - b.was;
}

export function buildCatalog() {
  return ledger.map(([id, name, cat, hist, note, cond, rows, usualOverride]) => {
    const offers = rows.map(toOffer).sort(byPrice);
    const product = { id, name, cat, hist, note, cond, offers, best: offers[0], usualOverride, cross: CROSS_CHECKS[id] || '' };
    product.verdict = judgeDeal(product);
    product.stores = offers.map((o) => o.store);
    return product;
  });
}

/** Counts for the audit strip at the top of the page. */
export function auditTotals(products) {
  const stores = new Set(products.flatMap((p) => p.stores));
  const offers = products.reduce((n, p) => n + p.offers.length, 0);
  const count = (key) => products.filter((p) => p.verdict.key === key).length;
  return {
    products: products.length,
    offers,
    stores: stores.size,
    storePage: products.reduce((n, p) => n + p.offers.filter((o) => o.check === 's' || o.check === 'n').length, 0),
    multiStore: products.filter((p) => p.offers.length > 1).length,
    padded: products.filter((p) => p.verdict.warnings.length > 0).length,
    newlow: count('newlow'),
    strong: count('strong'),
    routine: count('routine'),
    inflated: count('inflated'),
  };
}
