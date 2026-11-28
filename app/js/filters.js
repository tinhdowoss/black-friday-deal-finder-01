// Category, store, minimum-discount and verdict filters, the sort orders, and the counts shown on each chip.

import { matchesQuery, queryWords } from './search.js';
import { VERDICTS } from './verdict.js';

export const DISCOUNT_STEPS = [0, 20, 30, 40, 50];

export const SORTS = {
  score: { label: 'Tide score', fn: (a, b) => b.verdict.score - a.verdict.score },
  real: { label: 'Real cut', fn: (a, b) => b.verdict.real - a.verdict.real },
  price: { label: 'Lowest price', fn: (a, b) => a.shown.now - b.shown.now },
  saving: { label: 'Biggest $ saving', fn: (a, b) => b.shown.saving - a.shown.saving },
  verdict: { label: 'Verdict', fn: (a, b) => a.verdict.rank - b.verdict.rank || b.verdict.score - a.verdict.score },
  stores: { label: 'Most stores', fn: (a, b) => b.offers.length - a.offers.length || b.verdict.score - a.verdict.score },
};

/** The offer a row shows: the chosen store's, else the cheapest. */
export function shownOffer(product, store) {
  return (store && product.offers.find((o) => o.store === store)) || product.best;
}

function passes(product, state, words, skip) {
  const offer = shownOffer(product, state.store);
  if (skip !== 'cat' && state.cat && product.cat !== state.cat) return false;
  if (skip !== 'store' && state.store && !product.stores.includes(state.store)) return false;
  if (skip !== 'min' && state.min && offer.pct * 100 < state.min) return false;
  if (skip !== 'verdict' && state.verdict && product.verdict.key !== state.verdict) return false;
  return matchesQuery(product, words);
}

/** Products matching every active filter, each with the offer to show, in the chosen order. */
export function applyFilters(products, state) {
  const words = queryWords(state.q);
  const list = products
    .filter((p) => passes(p, state, words))
    .map((p) => Object.assign(p, { shown: shownOffer(p, state.store) }));
  return list.sort((SORTS[state.sort] || SORTS.score).fn);
}

/** How many products each option would show, given the other active filters. */
export function facetCounts(products, state) {
  const words = queryWords(state.q);
  const cats = {}, stores = {}, verdicts = {}, mins = {};
  for (const p of products) {
    if (passes(p, state, words, 'cat')) cats[p.cat] = (cats[p.cat] || 0) + 1;
    if (passes(p, state, words, 'store')) for (const s of new Set(p.stores)) stores[s] = (stores[s] || 0) + 1;
    if (passes(p, state, words, 'verdict')) verdicts[p.verdict.key] = (verdicts[p.verdict.key] || 0) + 1;
    if (passes(p, state, words, 'min')) {
      const pct = shownOffer(p, state.store).pct * 100;
      for (const step of DISCOUNT_STEPS) if (pct >= step) mins[step] = (mins[step] || 0) + 1;
    }
  }
  return { cats, stores, verdicts, mins, verdictOrder: Object.keys(VERDICTS) };
}
