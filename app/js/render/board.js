// The deal board: one row per product, its shown offer up front and the other stores' prices beside it.

import { esc, money, percent, utcStamp } from '../format.js';

function storeChips(product, shown) {
  return product.offers
    .filter((o) => o !== shown)
    .slice(0, 3)
    .map((o) => `<span class="alt${o.now < shown.now ? ' alt-lower' : ''}">${esc(o.store)} ${money(o.now)}</span>`)
    .join('');
}

function row(p, selected) {
  const o = p.shown;
  const v = p.verdict;
  const seen = o.check === 's' ? '<span class="seen" title="Price read on the store page">store page ✓</span>' : '';
  const cond = p.cond ? `<span class="cond">${esc(p.cond)}</span>` : '';
  return `<li class="deal${selected ? ' sel' : ''}" data-id="${p.id}">
    <div class="d-verdict v-${v.key}"><span class="badge">${v.short}</span><span class="score">${v.score}<small>/99</small></span></div>
    <div class="d-main">
      <h3>${esc(p.name)}</h3>
      <p class="d-meta"><span class="cat">${esc(p.cat)}</span> · checked ${utcStamp(o.checkedAt)} · ${esc(o.source)} ${seen}</p>
      <p class="d-why">${esc(v.why)}${v.warnings.length ? ` · <span class="warn">${esc(v.warnings[0])}</span>` : ''} ${cond}</p>
    </div>
    <div class="d-store"><b>${esc(o.store)}</b><div class="alts">${storeChips(p, o)}</div></div>
    <div class="d-price"><b>${money(o.now)}</b><s>${money(o.was)}</s>${o.check === 'f' ? '<small>from</small>' : ''}</div>
    <div class="d-off"><b>-${percent(o.pct)}</b><small>save ${money(o.saving)}</small></div>
    <a class="go" href="${esc(o.url)}" target="_blank" rel="noopener">${esc(o.store)} ↗</a>
  </li>`;
}

export function renderBoard(el, list, total, state, selectedId) {
  const head = document.getElementById('count');
  const filters = [state.q && `“${state.q}”`, state.cat, state.store, state.min && `${state.min}%+ off`, state.verdict].filter(Boolean);
  head.innerHTML = `<b>${list.length}</b> of ${total} deals${filters.length ? ' · ' + filters.map((f) => `<span class="tag">${esc(f)}</span>`).join(' ') : ''}`;
  el.innerHTML = list.length
    ? list.map((p) => row(p, p.id === selectedId)).join('')
    : `<li class="none">No deal matches all of these filters. <button data-clear>Clear filters</button></li>`;
}
