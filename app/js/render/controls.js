// The search box, the category / store / sort pickers and the discount and verdict chips, each with live counts.

import { esc } from '../format.js';
import { DISCOUNT_STEPS, SORTS } from '../filters.js';
import { VERDICTS } from '../verdict.js';

function options(all, counts, chosen, anyLabel) {
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  return `<option value="">${anyLabel}</option>` + all
    .map((v) => `<option value="${esc(v)}"${v === chosen ? ' selected' : ''}>${esc(v)} (${counts[v] || 0})</option>`)
    .join('') + (total ? '' : '');
}

/** Draws the controls once; later calls only refresh counts and selections. */
export function renderControls(el, state, facets, lists, total) {
  if (!el.firstChild) {
    el.innerHTML = `
      <label class="search"><span class="sr">Search deals</span>
        <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5"/><path d="M13 13l5 5"/></svg>
        <input id="q" type="search" placeholder="Search a product, brand or store" autocomplete="off"></label>
      <label class="pick"><span>Category</span><select id="cat"></select></label>
      <label class="pick"><span>Store</span><select id="store"></select></label>
      <label class="pick"><span>Sort</span><select id="sort">${Object.entries(SORTS).map(([k, s]) => `<option value="${k}">${s.label}</option>`).join('')}</select></label>
      <div class="chips" id="mins" role="group" aria-label="Minimum discount"></div>
      <div class="chips" id="verdicts" role="group" aria-label="Verdict"></div>`;
  }
  const q = el.querySelector('#q');
  if (document.activeElement !== q) q.value = state.q;
  el.querySelector('#cat').innerHTML = options(lists.cats, facets.cats, state.cat, `All categories (${lists.cats.length})`);
  el.querySelector('#store').innerHTML = options(lists.stores, facets.stores, state.store, `All stores (${lists.stores.length})`);
  el.querySelector('#sort').value = state.sort;
  el.querySelector('#mins').innerHTML = DISCOUNT_STEPS.map((step) =>
    `<button data-min="${step}" class="chip${state.min === step ? ' on' : ''}">${step ? step + '%+ off' : 'Any discount'} <em>${facets.mins[step] || 0}</em></button>`).join('');
  el.querySelector('#verdicts').innerHTML = `<button data-verdict="" class="chip${state.verdict ? '' : ' on'}">All verdicts <em>${total}</em></button>` +
    facets.verdictOrder.map((k) =>
      `<button data-verdict="${k}" class="chip v-chip v-${k}${state.verdict === k ? ' on' : ''}">${VERDICTS[k].label} <em>${facets.verdicts[k] || 0}</em></button>`).join('');
}

/** Wires the controls to a single `change(patch)` callback. */
export function bindControls(el, change) {
  el.addEventListener('input', (e) => {
    if (e.target.id === 'q') change({ q: e.target.value });
  });
  el.addEventListener('change', (e) => {
    if (['cat', 'store', 'sort'].includes(e.target.id)) change({ [e.target.id]: e.target.value });
  });
  el.addEventListener('click', (e) => {
    const chip = e.target.closest('.chip');
    if (!chip) return;
    if ('min' in chip.dataset) change({ min: Number(chip.dataset.min) });
    if ('verdict' in chip.dataset) change({ verdict: chip.dataset.verdict });
  });
}
