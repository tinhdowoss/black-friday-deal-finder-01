// "Is it really a deal?" Each product gets one of four verdicts, a 1-99 tide score and the evidence behind them.
//
// The usual price a store prints is not trusted on its own: the fair usual price is the lowest usual price any
// store quoted for the product (or a lower one a second source or the store page showed). The real cut is the
// best sale price against that fair usual price.
//   NEW LOW   a source says no store has sold it for less
//   STRONG    the best price of 2026, a return to an earlier low, or a first/rare markdown, with a real cut >= 15%
//   ROUTINE   an ordinary sale: no price history cited, or a small real cut
//   INFLATED  the printed discount is at least 10 points bigger than the real cut, or the real cut is under 5%

import { percent, money } from './format.js';

export const VERDICTS = {
  newlow: { label: 'New low', short: 'NEW LOW', rank: 0 },
  strong: { label: 'Strong price', short: 'STRONG', rank: 1 },
  routine: { label: 'Routine sale', short: 'ROUTINE', rank: 2 },
  inflated: { label: 'Inflated', short: 'INFLATED', rank: 3 },
};

const HISTORY_WORDS = {
  atl: 'lowest price on record',
  year: 'best price of 2026',
  match: 'back to an earlier low',
  rare: 'first or rare markdown',
  '': 'no price history cited',
};

const HISTORY_POINTS = { atl: 30, year: 20, match: 14, rare: 12, '': 0 };

/** The usual price a shopper should measure the deal against. */
export function fairUsual(product) {
  const quoted = Math.min(...product.offers.map((o) => o.was));
  return product.usualOverride ? Math.min(quoted, product.usualOverride) : quoted;
}

/** Offers whose printed usual price is 8% or more above the fair one. */
export function paddedOffers(product, fair) {
  return product.offers.filter((o) => o.was >= fair * 1.08);
}

/** Verdict key, score and plain-words evidence for one product. */
export function judgeDeal(product) {
  const best = product.best;
  const fair = fairUsual(product);
  const real = Math.max(0, (fair - best.now) / fair);
  const claimed = best.pct;
  const padded = paddedOffers(product, fair);
  let key;
  if (claimed - real >= 0.1 || real < 0.05) key = 'inflated';
  else if (product.hist === 'atl') key = 'newlow';
  else if (product.hist !== '' && real >= 0.15) key = 'strong';
  else key = 'routine';

  const storeSeen = product.offers.some((o) => o.check === 's');
  let score = real * 90 + HISTORY_POINTS[product.hist] + (storeSeen ? 6 : 0) + (product.offers.length > 1 ? 4 : 0);
  if (key === 'inflated') score -= 35;
  score = Math.max(1, Math.min(99, Math.round(score)));

  const why = [HISTORY_WORDS[product.hist], `real cut ${percent(real)} off ${money(fair)}`];
  if (key === 'inflated') why.push(`printed cut ${percent(claimed)}`);
  const warnings = padded.map((o) => `${o.store} prints ${money(o.was)} as usual`);
  return { key, ...VERDICTS[key], score, fair, real, why: why.join(' · '), warnings };
}
