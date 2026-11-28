// Lowtide boot: loads the stylesheet, builds the catalog, and redraws the board, controls and detail panel
// whenever the state (kept in the address hash) changes.

import { buildCatalog, auditTotals } from './catalog.js';
import { applyFilters, facetCounts } from './filters.js';
import { readState, writeState } from './router.js';
import { renderAudit } from './render/audit.js';
import { renderControls, bindControls } from './render/controls.js';
import { renderBoard } from './render/board.js';
import { renderDetail } from './render/detail.js';

function loadStyles() {
  return new Promise((resolve) => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'css/lowtide.css';
    link.onload = link.onerror = resolve;
    document.head.append(link);
  });
}

const $ = (id) => document.getElementById(id);
const products = buildCatalog();
const lists = {
  cats: [...new Set(products.map((p) => p.cat))].sort(),
  stores: [...new Set(products.flatMap((p) => p.stores))].sort((a, b) => a.localeCompare(b)),
};
let state = readState();
const isPhone = () => matchMedia('(max-width: 760px)').matches;

function draw() {
  const list = applyFilters(products, state);
  renderControls($('controls'), state, facetCounts(products, state), lists, products.length);
  const selected = list.find((p) => p.id === state.id) || products.find((p) => p.id === state.id) || (isPhone() ? null : list[0]);
  renderBoard($('board'), list, products.length, state, selected && selected.id);
  renderDetail($('detail'), selected);
  document.body.classList.toggle('sheet-open', Boolean(state.id) && isPhone());
  writeState(state);
}

function change(patch) {
  state = { ...state, ...patch };
  if (!('id' in patch)) state.id = isPhone() ? '' : state.id;
  draw();
}

await loadStyles();
renderAudit($('audit'), auditTotals(products));
bindControls($('controls'), change);
$('board').addEventListener('click', (e) => {
  if (e.target.closest('a')) return;
  if (e.target.closest('[data-clear]')) return change({ q: '', cat: '', store: '', min: 0, verdict: '' });
  const li = e.target.closest('.deal');
  if (li) change({ id: li.dataset.id });
});
$('detail').addEventListener('click', (e) => {
  if (e.target.closest('[data-close]')) change({ id: '' });
});
addEventListener('hashchange', () => {
  state = readState();
  draw();
});
draw();
document.body.classList.add('ready');
